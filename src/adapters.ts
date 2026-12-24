/**
 * Backend adapters — the shared plumbing behind every component's
 * "connect it to YOUR backend" props.
 *
 * The library never assumes a backend shape. Each data-driven
 * component accepts either:
 *   1. a handler function you write (any transport: fetch, axios,
 *      tRPC, GraphQL, a local store), or
 *   2. a declarative endpoint object ({ url, method, headers, … })
 *      that the component calls with fetch/XHR for you.
 *
 * This module holds the pieces both styles share: header resolution
 * (static or a function, e.g. to attach a fresh auth token), URL
 * templates (`/api/products/{id}`), response parsing, and mapping
 * the common validation-error shapes ({ errors: { field: [msg] } },
 * Laravel/Rails/Django/FastAPI style) onto field errors.
 *
 * Component-specific adapters live with their components:
 *   - FileUpload  `upload` / `onUpload` / `onDelete`
 *   - DataTable   `dataSource` (+ `createTableDataSource`)
 *   - Form        `submit` / `endpoint` (+ `mapData`)
 *   - Select      `loadOptions` / `optionsEndpoint`
 *   - ActionDef   `request`
 * Import the shared helpers from 'filament-ui-react/adapters'.
 */

import type { FormEvent } from 'react';

/** Headers as a plain object, or a (possibly async) factory — use the
 *  factory form to attach a token that can change between requests. */
export type AdapterHeaders =
  | Record<string, string>
  | (() => Record<string, string> | Promise<Record<string, string>>);

export async function resolveAdapterHeaders(
  headers: AdapterHeaders | undefined,
): Promise<Record<string, string>> {
  if (!headers) return {};
  return typeof headers === 'function' ? headers() : headers;
}

/** Error thrown by endpoint adapters on a non-2xx response. `body`
 *  is the parsed JSON body when the server sent one, else text. */
export class AdapterHttpError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown, message?: string) {
    super(message ?? adapterErrorMessage(status, body));
    this.name = 'AdapterHttpError';
    this.status = status;
    this.body = body;
  }
}

/** Best human message from a typical API error body. */
export function adapterErrorMessage(status: number, body: unknown): string {
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;
    for (const key of ['message', 'error', 'detail', 'title']) {
      const value = record[key];
      if (typeof value === 'string' && value) return value;
    }
    const errors = mapValidationErrors(body);
    const first = Object.values(errors)[0]?.[0];
    if (first) return first;
  }
  if (typeof body === 'string' && body.trim()) return body.trim();
  return `Request failed (${status})`;
}

/**
 * Map common validation-error payloads to `{ field: [messages] }`:
 *   { errors: { name: ['Required'] } }          Laravel / Rails
 *   { errors: { name: 'Required' } }
 *   { detail: [{ loc: ['body','name'], msg }] } FastAPI / Pydantic
 *   { name: ['Required'] }                      DRF serializer errors
 * Returns {} when nothing field-shaped is found.
 */
export function mapValidationErrors(
  body: unknown,
): Record<string, string[]> {
  if (!body || typeof body !== 'object') return {};
  const record = body as Record<string, unknown>;

  const fromObject = (value: unknown): Record<string, string[]> | null => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return null;
    }
    const out: Record<string, string[]> = {};
    for (const [field, messages] of Object.entries(
      value as Record<string, unknown>,
    )) {
      if (typeof messages === 'string') out[field] = [messages];
      else if (Array.isArray(messages)) {
        const strings = messages.filter(
          (m): m is string => typeof m === 'string',
        );
        if (strings.length) out[field] = strings;
      }
    }
    return Object.keys(out).length ? out : null;
  };

  const nested = fromObject(record.errors);
  if (nested) return nested;

  if (Array.isArray(record.detail)) {
    const out: Record<string, string[]> = {};
    for (const item of record.detail) {
      if (!item || typeof item !== 'object') continue;
      const { loc, msg } = item as { loc?: unknown; msg?: unknown };
      if (typeof msg !== 'string') continue;
      const path = Array.isArray(loc)
        ? loc.filter((part) => part !== 'body').join('.')
        : '';
      const field = path || '_form';
      (out[field] ??= []).push(msg);
    }
    if (Object.keys(out).length) return out;
  }

  // DRF style: the body itself is the field map. Only accept it when
  // every value is string/string[] so success payloads never match.
  const entries = Object.entries(record);
  if (
    entries.length > 0 &&
    entries.every(
      ([, value]) =>
        typeof value === 'string' ||
        (Array.isArray(value) &&
          value.every((m) => typeof m === 'string')),
    )
  ) {
    return fromObject(record) ?? {};
  }
  return {};
}

/** Fill `{placeholder}` segments from a values map (URL-encoded).
 *  Unknown placeholders are left untouched so misconfiguration is
 *  visible in the request URL instead of silently dropped. */
export function fillUrlTemplate(
  template: string,
  values: Record<string, unknown>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined || value === null
      ? match
      : encodeURIComponent(String(value));
  });
}

/** Append params to a URL, skipping null/undefined/'' values and
 *  expanding arrays as repeated keys. */
export function appendQueryParams(
  url: string,
  params: Record<string, unknown>,
): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item !== undefined && item !== null && item !== '') {
          search.append(key, String(item));
        }
      }
    } else if (typeof value === 'object') {
      search.set(key, JSON.stringify(value));
    } else {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  if (!query) return url;
  return `${url}${url.includes('?') ? '&' : '?'}${query}`;
}

/** Parse a fetch Response body as JSON when possible, else text. */
export async function parseAdapterResponse(
  response: Response,
): Promise<unknown> {
  const text = await response.text().catch(() => '');
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

/** fetch + parse + throw AdapterHttpError on non-2xx. */
export async function adapterFetch(
  url: string,
  init: RequestInit = {},
): Promise<unknown> {
  const response = await fetch(url, init);
  const body = await parseAdapterResponse(response);
  if (!response.ok) throw new AdapterHttpError(response.status, body);
  return body;
}

/* ------------------------------------------------------------------ */
/* File upload transport (used by FileUpload + useUpload)              */
/* ------------------------------------------------------------------ */

/** What an upload handler/endpoint may return. A bare string is
 *  treated as the stored path (and id). All fields optional: the
 *  component keeps the local name/size/type/preview for the rest. */
export interface FileUploadResult {
  id?: string | number;
  url?: string;
  path?: string;
  name?: string;
  size?: number;
  type?: string;
  meta?: Record<string, unknown>;
  /** Resumable uploads: the persisted upload key, server session
   *  id and whole-file SHA-256 (when checksum was enabled). */
  uploadKey?: string;
  sessionId?: string;
  checksum?: string;
}

export interface FileUploadContext {
  file: File;
  /** Form field name the file belongs to */
  fieldName: string;
  /** Report real progress; the pond item updates live */
  onProgress: (loaded: number, total: number) => void;
  /** Aborted when the user removes the file mid-upload */
  signal: AbortSignal;
}

/** Custom transport: upload however you like (signed URLs, S3
 *  multipart, tus, your API client) and return where it landed. */
export type FileUploadHandler = (
  ctx: FileUploadContext,
) => Promise<FileUploadResult | string | void>;

/** Declarative endpoint: the component POSTs multipart FormData
 *  (XHR, so progress is real) and maps the JSON response. */
export interface FileUploadEndpoint {
  url: string;
  method?: string;
  headers?: AdapterHeaders;
  /** FormData field name for the file (default: the field's name) */
  fieldName?: string;
  /** Extra FormData fields, static or derived from the file */
  data?:
    | Record<string, string | Blob>
    | ((file: File) => Record<string, string | Blob>);
  credentials?: RequestCredentials;
  /** Map your API's JSON to a FileUploadResult. Default mapping
   *  understands { id, url, path } at the top level or under `data`,
   *  plus common aliases (file_url, storage_path, filename…). */
  mapResponse?: (body: unknown, response: Response) => FileUploadResult | string;
  /** DELETE endpoint for removing a stored file; `{id}` and `{path}`
   *  placeholders are filled from the item. Omit to skip server
   *  deletes (e.g. when your form submit prunes instead). */
  deleteUrl?: string | ((item: { id: string; path?: string }) => string);
  deleteMethod?: string;
}

export type FileUploadAdapter = FileUploadHandler | FileUploadEndpoint;

export type FileDeleteHandler<Item = { id: string; path?: string }> = (
  item: Item,
) => Promise<void> | void;

/** Default response mapping for upload endpoints (exported for tests
 *  and for composing inside a custom mapResponse). */
export function mapUploadResponse(body: unknown): FileUploadResult {
  if (typeof body === 'string') return { path: body, id: body };
  if (!body || typeof body !== 'object') return {};
  const root = body as Record<string, unknown>;
  const inner =
    root.data && typeof root.data === 'object' && !Array.isArray(root.data)
      ? (root.data as Record<string, unknown>)
      : root;
  const pick = (...keys: string[]) => {
    for (const key of keys) {
      const value = inner[key];
      if (value !== undefined && value !== null && value !== '') return value;
    }
    return undefined;
  };
  const id = pick('id', 'file_id', 'uuid');
  const path = pick('path', 'storage_path', 'key', 'file_path');
  const url = pick('url', 'file_url', 'public_url', 'location', 'href');
  const name = pick('name', 'filename', 'file_name', 'original_name');
  const size = pick('size', 'file_size');
  const type = pick('type', 'mime_type', 'content_type');
  return {
    ...(id !== undefined && { id: id as string | number }),
    ...(path !== undefined && { path: String(path) }),
    ...(url !== undefined && { url: String(url) }),
    ...(name !== undefined && { name: String(name) }),
    ...(typeof size === 'number' && { size }),
    ...(type !== undefined && { type: String(type) }),
    meta: inner,
  };
}

/** Run an endpoint upload over XHR so progress events are real. */
export async function uploadFileToEndpoint(
  endpoint: FileUploadEndpoint,
  ctx: FileUploadContext,
): Promise<FileUploadResult> {
  const headers = await resolveAdapterHeaders(endpoint.headers);
  const form = new FormData();
  const extra =
    typeof endpoint.data === 'function'
      ? endpoint.data(ctx.file)
      : (endpoint.data ?? {});
  for (const [key, value] of Object.entries(extra)) form.append(key, value);
  form.append(endpoint.fieldName ?? ctx.fieldName, ctx.file, ctx.file.name);

  return new Promise<FileUploadResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(endpoint.method ?? 'POST', endpoint.url);
    if (endpoint.credentials === 'include') xhr.withCredentials = true;
    for (const [key, value] of Object.entries(headers)) {
      xhr.setRequestHeader(key, value);
    }
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) ctx.onProgress(event.loaded, event.total);
    };
    const onAbort = () => xhr.abort();
    ctx.signal.addEventListener('abort', onAbort, { once: true });
    xhr.onload = () => {
      ctx.signal.removeEventListener('abort', onAbort);
      let body: unknown = xhr.responseText;
      try {
        body = JSON.parse(xhr.responseText) as unknown;
      } catch {
        /* plain-text response (e.g. the stored path) */
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        const mapped = endpoint.mapResponse
          ? endpoint.mapResponse(body, xhr as unknown as Response)
          : mapUploadResponse(body);
        resolve(typeof mapped === 'string' ? { path: mapped, id: mapped } : mapped);
      } else {
        reject(new AdapterHttpError(xhr.status, body));
      }
    };
    xhr.onerror = () => {
      ctx.signal.removeEventListener('abort', onAbort);
      reject(new Error('Upload failed. Check your connection.'));
    };
    xhr.onabort = () => reject(new DOMException('Upload aborted', 'AbortError'));
    xhr.send(form);
  });
}


/* ------------------------------------------------------------------ */
/* Async select options transport (used by Select + useAsyncOptions)   */
/* ------------------------------------------------------------------ */

export interface AdapterOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}
export type AdapterOptionEntry =
  | AdapterOption
  | { label: string; options: AdapterOption[] };
export type AdapterOptionsLoader = (
  query: string,
) => Promise<readonly AdapterOptionEntry[]>;

/** Declarative options endpoint: GET {url}?{queryParam}={search},
 *  map the JSON rows to { value, label }. Default mapping accepts
 *  an array (or { data: [...] }) of { id|value, name|label|title }. */
export interface SelectOptionsEndpoint {
  url: string;
  /** Search query parameter name (default 'search') */
  queryParam?: string;
  headers?: AdapterHeaders;
  credentials?: RequestCredentials;
  /** Extra static query params (e.g. { per_page: 50 }) */
  params?: Record<string, unknown>;
  mapOption?: (row: Record<string, unknown>) => AdapterOption;
  mapResponse?: (body: unknown) => readonly AdapterOptionEntry[];
}

/** Default row -> option mapping (exported for tests/composition). */
export function mapSelectOption(row: Record<string, unknown>): AdapterOption {
  const value = row.value ?? row.id ?? row.key ?? '';
  const label = row.label ?? row.name ?? row.title ?? String(value);
  return {
    value: value as string | number,
    label: String(label),
    ...(row.disabled !== undefined && { disabled: Boolean(row.disabled) }),
  };
}

/** Build an async options loader from an endpoint object. Usable
 *  standalone: options={createSelectOptionsLoader({ url: '/api/brands' })} */
export function createSelectOptionsLoader(
  endpoint: SelectOptionsEndpoint,
): AdapterOptionsLoader {
  return async (query) => {
    const url = appendQueryParams(endpoint.url, {
      ...endpoint.params,
      [endpoint.queryParam ?? 'search']: query || undefined,
    });
    const body = await adapterFetch(url, {
      headers: await resolveAdapterHeaders(endpoint.headers),
      credentials: endpoint.credentials,
    });
    if (endpoint.mapResponse) return endpoint.mapResponse(body);
    const rows = Array.isArray(body)
      ? body
      : body && typeof body === 'object' &&
          Array.isArray((body as Record<string, unknown>).data)
        ? ((body as Record<string, unknown>).data as unknown[])
        : [];
    return rows
      .filter(
        (row): row is Record<string, unknown> =>
          Boolean(row) && typeof row === 'object',
      )
      .map((row) => (endpoint.mapOption ?? mapSelectOption)(row));
  };
}


export interface UploadedFileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  /** Local object URL, data URL, or the stored file's URL once uploaded */
  url?: string;
  /** Server-side storage path returned by your upload endpoint
   *  (e.g. 'avatars/123.png'). Persist this only if your backend
   *  can resolve it back to a URL/name/mime on reload; for
   *  direct-to-cloud uploads where path is a bare provider id,
   *  persist `url` instead or the stored preview is lost. */
  path?: string;
  /** Upload progress 0..100 (real when an upload adapter is set) */
  progress?: number;
  /** Anything else your endpoint returned, kept verbatim */
  meta?: Record<string, unknown>;
  /** Resumable uploads: persisted upload key / session id /
   *  whole-file SHA-256, when the resumable transport was used. */
  uploadKey?: string;
  sessionId?: string;
  checksum?: string;
}

/* ------------------------------------------------------------------ */
/* Form submit transport (used by Form + useForm)                      */
/* ------------------------------------------------------------------ */

/** Context handed to a Form submit handler. */
export interface FormSubmitContext {
  /** Schema state at submit time (the whole form object) */
  data: Record<string, unknown>;
  event: FormEvent<HTMLFormElement>;
}

/** Custom submit transport: create/update however you like.
 *  Throw an AdapterHttpError (or any error carrying a validation
 *  body) and field errors are mapped back into the schema. */
export type FormSubmitHandler = (
  ctx: FormSubmitContext,
) => Promise<unknown> | unknown;

/** Declarative submit endpoint: JSON POST/PATCH/PUT of the mapped
 *  schema state; 422-style validation errors map onto fields. */
export interface FormSubmitEndpoint {
  url: string;
  method?: string;
  headers?: AdapterHeaders;
  credentials?: RequestCredentials;
  /** Transform schema state into your API payload (rename keys,
   *  strip read-only fields, nest relations…). Default: as-is. */
  mapData?: (data: Record<string, unknown>) => unknown;
  /** Map an error body to field errors. Default understands
   *  Laravel/Rails {errors:{f:[msg]}}, DRF, and FastAPI shapes. */
  mapErrors?: (body: unknown) => Record<string, string[]>;
}

export type FormSubmitAdapter = FormSubmitHandler | FormSubmitEndpoint;

