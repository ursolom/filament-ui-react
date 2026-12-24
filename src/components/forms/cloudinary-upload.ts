/**
 * Cloudinary signed-upload adapter for FileUpload / useUpload.
 *
 * The browser never sees the Cloudinary API secret. The flow is:
 *
 *   1. The adapter POSTs file metadata (name, size, mime type,
 *      field name, resource type, a client-generated upload id)
 *      to YOUR signing endpoint (`signUrl`, default
 *      `/api/uploads/cloudinary/sign`), which authenticates the
 *      user, scopes the upload to their tenant, validates the
 *      declaration, and returns signed upload parameters.
 *   2. The adapter POSTs the file bytes directly to Cloudinary
 *      (`https://api.cloudinary.com/v1_1/<cloud>/<resource>/upload`)
 *      as multipart FormData: `file`, `api_key`, `signature`,
 *      and exactly the signed `params` the server returned —
 *      nothing added, nothing dropped, because Cloudinary rejects
 *      a signature whose submitted fields differ from the signed
 *      ones.
 *   3. Cloudinary's JSON response maps onto the usual
 *      FileUploadResult: `id`/`path` are the `public_id`, `url` is the `secure_url`
 *      (preview/download). Persist the `url` (or resolve the
 *      public_id back to a delivery URL server-side): persisting
 *      the bare public_id alone loses preview/name/mime on reload, and
 *      the full response is kept in `meta`.
 *
 * Large files use Cloudinary's chunked upload: sequential chunks
 * sharing one `X-Unique-Upload-Id` header, each with a
 * `Content-Range: bytes <start>-<end>/<total>` header. Every
 * chunk except the last must be larger than 5 MB (Cloudinary's
 * rule), intermediate responses are `{ done: false }`, and the
 * final chunk returns the full asset. Chunks retry on
 * network/5xx/429 with backoff, re-sending the same range under
 * the same upload id, and a 401 (an expired signature — they are
 * valid for one hour) triggers one re-sign with the same upload
 * id before retrying. That is the resume Cloudinary supports:
 * there is no status/abort endpoint for a partial chunked
 * upload, so `createCloudinaryResumableAdapter` below plugs the
 * same transport into FileUpload's resumable controller
 * (pause/resume/cancel/retry + persisted session) and trusts the
 * persisted offset on resume instead of a server status read.
 *
 * Usage:
 *
 *   import { FileUpload, createCloudinaryUploadAdapter }
 *     from 'filament-ui-react/components/forms';
 *
 *   <FileUpload
 *     name="image" image
 *     upload={createCloudinaryUploadAdapter({
 *       signUrl: '/api/uploads/cloudinary/sign',
 *       folder: 'products',          // requested subfolder; the
 *                                    // server scopes it per tenant
 *     })}
 *   />
 *
 *   // Large files with pause/resume controls:
 *   <FileUpload
 *     name="video"
 *     upload={createCloudinaryResumableAdapter({ signUrl })}
 *   />
 *
 * Signing endpoint contract (see docs/CLOUDINARY.md for the
 * reference Go implementation and Vercel env setup):
 *
 *   POST signUrl
 *     { fileName, size, mimeType, fieldName, resourceType,
 *       uploadId, folder?, tags?, type? }
 *     -> { cloudName, apiKey, timestamp, signature,
 *          resourceType, uploadUrl?,
 *          params: { folder, public_id, timestamp, … } }
 *
 * `params` is forwarded verbatim; a flat response (folder /
 * public_id / tags / … at the top level) is also accepted. A
 * response containing an API secret is refused outright — that
 * value must never reach the browser.
 */

import {
  AdapterHttpError,
  parseAdapterResponse,
  resolveAdapterHeaders,
  type AdapterHeaders,
  type FileUploadContext,
  type FileUploadResult,
} from '../../adapters';
import type {
  ResumableUploadAdapter,
  ResumableUploadOptions,
} from './resumable-upload';

export type CloudinaryResourceType = 'image' | 'video' | 'raw' | 'auto';

/** Delivery type signed into the upload. `upload` (default) is
 *  publicly deliverable; `private`/`authenticated` assets need
 *  signed delivery URLs, so FileUpload previews will not load
 *  until your backend signs those too. */
export type CloudinaryDeliveryType = 'upload' | 'private' | 'authenticated';

/** Metadata sent to the signing endpoint. The server is
 *  authoritative: it validates this declaration and decides the
 *  final folder, public_id, formats and delivery type. */
export interface CloudinarySignRequest {
  fileName: string;
  size: number;
  mimeType: string;
  fieldName: string;
  resourceType: CloudinaryResourceType;
  /** Stable id for this file upload: chunk retries, re-signs and
   *  resumable sessions reuse it, so a deterministic server can
   *  derive the same public_id every time. */
  uploadId: string;
  /** Requested subfolder (server scopes it under the tenant). */
  folder?: string;
  tags?: string[];
  type?: CloudinaryDeliveryType;
}

/** What the signing endpoint returns. `params` holds every
 *  signed field (including `timestamp`) exactly as it must be
 *  submitted to Cloudinary; flat signed fields are accepted as a
 *  fallback when `params` is absent. Never include the secret. */
export interface CloudinarySignedUpload {
  cloudName?: string;
  cloud_name?: string;
  apiKey?: string;
  api_key?: string;
  timestamp?: number | string;
  signature?: string;
  resourceType?: CloudinaryResourceType;
  resource_type?: CloudinaryResourceType;
  /** Optional explicit upload URL. Must be a Cloudinary API URL
   *  (or under `apiBaseUrl` when that is customized). */
  uploadUrl?: string;
  upload_url?: string;
  params?: Record<string, string | number | boolean>;
  // Flat signed-field fallback (used only without `params`).
  folder?: string;
  public_id?: string;
  publicId?: string;
  tags?: string;
  context?: string;
  type?: string;
  upload_preset?: string;
  allowed_formats?: string;
  overwrite?: boolean | string;
  unique_filename?: boolean | string;
  use_filename?: boolean | string;
  invalidate?: boolean | string;
  eager?: string;
  transformation?: string;
  access_mode?: string;
  [key: string]: unknown;
}

export interface CloudinaryUploadOptions {
  /** Your signing endpoint (default '/api/uploads/cloudinary/sign'). */
  signUrl?: string;
  /** Custom signer instead of `signUrl` (your API client, tRPC…). */
  sign?: (
    request: CloudinarySignRequest,
    signal: AbortSignal,
  ) => Promise<CloudinarySignedUpload>;
  /** Headers for the signing request (auth token, tenant, …). */
  headers?: AdapterHeaders;
  /** Credentials for the signing request. Same-origin cookies
   *  ride by default; set 'include' for a cross-origin API. */
  credentials?: RequestCredentials;
  /** Default 'auto': inferred from the mime type (image/* →
   *  image, video/* and audio/* → video, everything else raw).
   *  The signing response may override it. */
  resourceType?: CloudinaryResourceType;
  /** Requested subfolder, sent to the signer for scoping. */
  folder?: string;
  tags?: string[];
  type?: CloudinaryDeliveryType;
  /**
   * Chunked upload for large files. 'auto' (default) chunks when
   * the file is larger than `chunkThresholdBytes`; true chunks
   * whenever the file needs more than one chunk; false always
   * sends one request (Cloudinary requires chunking above
   * 100 MB, so false can fail there).
   */
  chunked?: boolean | 'auto';
  /** Bytes per chunk (default 20,000,000, Cloudinary's widget
   *  default). Must be > 5,000,000 and ≤ 100,000,000. */
  chunkSize?: number;
  /** 'auto' chunking threshold (default: chunkSize). */
  chunkThresholdBytes?: number;
  /** Retries per chunk / single-shot request on network, 5xx or
   *  429 failures (default 3), exponential backoff. */
  maxChunkRetries?: number;
  retryDelayMs?: number;
  maxRetryDelayMs?: number;
  /** Injected fetch (tests, custom clients). Used for the signing
   *  request and, unless transport is 'xhr', the upload itself —
   *  fetch cannot report upload progress, so progress then lands
   *  per chunk. */
  fetch?: typeof fetch;
  /** Upload transport. 'xhr' (default when available) reports
   *  real in-flight progress; 'fetch' reports per chunk. */
  transport?: 'xhr' | 'fetch';
  /** Cloudinary API base (default 'https://api.cloudinary.com/v1_1').
   *  Override for a regional endpoint or a test double. */
  apiBaseUrl?: string;
}

export const DEFAULT_CLOUDINARY_SIGN_URL = '/api/uploads/cloudinary/sign';
export const DEFAULT_CLOUDINARY_CHUNK_SIZE = 20_000_000;
/** Cloudinary: every chunk except the last must exceed 5 MB. */
export const MIN_CLOUDINARY_CHUNK_SIZE = 5_000_000;
export const MAX_CLOUDINARY_CHUNK_SIZE = 100_000_000;

const RESOURCE_TYPES: readonly string[] = ['image', 'video', 'raw', 'auto'];

/** Infer the Cloudinary resource type from a mime type. Audio is
 *  a `video` resource on Cloudinary; unknown types are `raw`. */
export function inferCloudinaryResourceType(
  mimeType: string,
): Exclude<CloudinaryResourceType, 'auto'> {
  const type = mimeType.toLowerCase();
  if (type.startsWith('image/')) return 'image';
  if (type.startsWith('video/') || type.startsWith('audio/')) return 'video';
  return 'raw';
}

/** Map a Cloudinary upload response onto a FileUploadResult.
 *  `id`/`path` are the public_id to persist; `url` is the
 *  secure_url for preview/download. */
export function mapCloudinaryUploadResponse(
  body: unknown,
): FileUploadResult {
  if (!body || typeof body !== 'object') return {};
  const record = body as Record<string, unknown>;
  const publicId =
    typeof record.public_id === 'string' ? record.public_id : undefined;
  const url =
    typeof record.secure_url === 'string'
      ? record.secure_url
      : typeof record.url === 'string'
        ? record.url
        : undefined;
  const name =
    typeof record.original_filename === 'string'
      ? record.original_filename
      : undefined;
  return {
    ...(publicId && { id: publicId, path: publicId }),
    ...(url && { url }),
    ...(name && { name }),
    ...(typeof record.bytes === 'number' && { size: record.bytes }),
    meta: {
      ...record,
      provider: 'cloudinary',
      ...(publicId && { publicId }),
      ...(typeof record.asset_id === 'string' && {
        assetId: record.asset_id,
      }),
      ...(typeof record.resource_type === 'string' && {
        resourceType: record.resource_type,
      }),
      ...(typeof record.format === 'string' && { format: record.format }),
      ...(typeof record.version === 'number' && {
        version: record.version,
      }),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Signing                                                             */
/* ------------------------------------------------------------------ */

interface NormalizedSignedUpload {
  cloudName: string;
  apiKey: string;
  signature: string;
  resourceType: CloudinaryResourceType;
  uploadUrl: string;
  /** Signed fields, forwarded verbatim (timestamp included). */
  params: Record<string, string>;
}

const FLAT_SIGNED_FIELDS = [
  'folder',
  'asset_folder',
  'use_asset_folder_as_public_id_prefix',
  'display_name',
  'public_id',
  'tags',
  'context',
  'type',
  'upload_preset',
  'allowed_formats',
  'overwrite',
  'unique_filename',
  'use_filename',
  'invalidate',
  'eager',
  'transformation',
  'access_mode',
] as const;

function assertNoSecret(value: unknown, path: string): void {
  if (!value || typeof value !== 'object') return;
  for (const [key, entry] of Object.entries(
    value as Record<string, unknown>,
  )) {
    if (/api[_-]?secret/i.test(key) && entry) {
      throw new Error(
        `Cloudinary signing response contained a secret at ${path}.${key}; ` +
          'the API secret must never reach the browser. Fix the signing endpoint.',
      );
    }
    if (entry && typeof entry === 'object') {
      assertNoSecret(entry, `${path}.${key}`);
    }
  }
}

function normalizeSignedUpload(
  signed: CloudinarySignedUpload,
  requestedResourceType: CloudinaryResourceType,
  apiBaseUrl: string,
): NormalizedSignedUpload {
  assertNoSecret(signed, 'signedUpload');
  const cloudName = signed.cloudName ?? signed.cloud_name;
  const apiKey = signed.apiKey ?? signed.api_key;
  const signature = signed.signature;
  if (!cloudName || !/^[A-Za-z0-9_-]+$/.test(cloudName)) {
    throw new Error('Cloudinary signing response has no valid cloudName.');
  }
  if (!apiKey || /\s/.test(apiKey)) {
    throw new Error('Cloudinary signing response has no valid apiKey.');
  }
  if (!signature || !/^[0-9a-f]{40}$|^[0-9a-f]{64}$/i.test(signature)) {
    throw new Error(
      'Cloudinary signing response has no valid signature (SHA-1 or SHA-256 hex).',
    );
  }
  const resourceType =
    signed.resourceType ?? signed.resource_type ?? requestedResourceType;
  if (!RESOURCE_TYPES.includes(resourceType)) {
    throw new Error(
      `Cloudinary signing response has an invalid resourceType: ${String(resourceType)}`,
    );
  }

  const params: Record<string, string> = {};
  if (signed.params && typeof signed.params === 'object') {
    for (const [key, value] of Object.entries(signed.params)) {
      // file/api_key/signature are added by the adapter; a params
      // copy would submit a field twice and break the signature.
      if (['file', 'api_key', 'signature', 'cloud_name', 'resource_type'].includes(key)) {
        continue;
      }
      params[key] = String(value);
    }
  } else {
    for (const field of FLAT_SIGNED_FIELDS) {
      const value =
        field === 'public_id'
          ? (signed.public_id ?? signed.publicId)
          : signed[field];
      if (value !== undefined && value !== null && value !== '') {
        params[field] = String(value);
      }
    }
  }
  const timestamp = params.timestamp ?? signed.timestamp;
  if (timestamp === undefined || timestamp === '') {
    throw new Error('Cloudinary signing response has no timestamp.');
  }
  params.timestamp = String(timestamp);

  const base = apiBaseUrl.replace(/\/+$/, '');
  let uploadUrl = signed.uploadUrl ?? signed.upload_url;
  if (uploadUrl) {
    // The file bytes go to this URL: only ever to Cloudinary (or
    // an explicitly configured apiBaseUrl, e.g. a test double).
    const allowed =
      uploadUrl.startsWith(`${base}/`) ||
      /^https:\/\/[a-z0-9-]+\.cloudinary\.com\//i.test(uploadUrl);
    if (!allowed) {
      throw new Error(
        'Cloudinary signing response returned an uploadUrl outside Cloudinary; refusing to send the file there.',
      );
    }
  } else {
    uploadUrl = `${base}/${cloudName}/${resourceType}/upload`;
  }
  return { cloudName, apiKey, signature, resourceType, uploadUrl, params };
}

async function requestSignature(
  options: CloudinaryUploadOptions,
  request: CloudinarySignRequest,
  signal: AbortSignal,
): Promise<NormalizedSignedUpload> {
  const apiBaseUrl = options.apiBaseUrl ?? 'https://api.cloudinary.com/v1_1';
  let signed: CloudinarySignedUpload;
  if (options.sign) {
    signed = await options.sign(request, signal);
  } else {
    const fetchFn = options.fetch ?? globalThis.fetch;
    if (!fetchFn) throw new Error('No fetch implementation available.');
    const response = await fetchFn(
      options.signUrl ?? DEFAULT_CLOUDINARY_SIGN_URL,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(await resolveAdapterHeaders(options.headers)),
        },
        credentials: options.credentials,
        signal,
        body: JSON.stringify(request),
      },
    );
    const body = await parseAdapterResponse(response);
    if (!response.ok) throw new AdapterHttpError(response.status, body);
    if (!body || typeof body !== 'object') {
      throw new Error('Cloudinary signing endpoint returned no JSON object.');
    }
    signed = body as CloudinarySignedUpload;
  }
  return normalizeSignedUpload(signed, request.resourceType, apiBaseUrl);
}

function signRequestFor(
  options: CloudinaryUploadOptions,
  file: File,
  fieldName: string,
  uploadId: string,
): CloudinarySignRequest {
  const resourceType =
    options.resourceType && options.resourceType !== 'auto'
      ? options.resourceType
      : inferCloudinaryResourceType(file.type);
  return {
    fileName: file.name,
    size: file.size,
    mimeType: file.type || 'application/octet-stream',
    fieldName,
    resourceType,
    uploadId,
    ...(options.folder && { folder: options.folder }),
    ...(options.tags?.length && { tags: options.tags }),
    ...(options.type && { type: options.type }),
  };
}

function newUploadId(): string {
  const uuid = globalThis.crypto?.randomUUID?.();
  if (uuid) return uuid;
  return `upload-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/* ------------------------------------------------------------------ */
/* Upload transport (XHR for progress, fetch otherwise)                */
/* ------------------------------------------------------------------ */

interface UploadResponse {
  status: number;
  body: unknown;
}

function parseUploadBody(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function cloudinaryError(status: number, body: unknown): AdapterHttpError {
  // Cloudinary errors are { error: { message } }, which the
  // generic adapter message extractor does not read.
  const message =
    body && typeof body === 'object'
      ? (body as { error?: { message?: unknown } }).error?.message
      : undefined;
  return new AdapterHttpError(
    status,
    body,
    typeof message === 'string' && message
      ? `Cloudinary upload failed (${status}): ${message}`
      : `Cloudinary upload failed (${status})`,
  );
}

async function postToCloudinary(
  options: CloudinaryUploadOptions,
  signed: NormalizedSignedUpload,
  filePart: Blob,
  fileName: string,
  chunk: { uploadId: string; start: number; end: number; total: number } | null,
  signal: AbortSignal,
  onChunkProgress: (loadedInChunk: number) => void,
): Promise<unknown> {
  const form = new FormData();
  form.append('file', filePart, fileName);
  form.append('api_key', signed.apiKey);
  form.append('signature', signed.signature);
  for (const [key, value] of Object.entries(signed.params)) {
    form.append(key, value);
  }
  const headers: Record<string, string> = {};
  if (chunk) {
    headers['X-Unique-Upload-Id'] = chunk.uploadId;
    headers['Content-Range'] =
      `bytes ${chunk.start}-${chunk.end - 1}/${chunk.total}`;
  }

  const useXhr =
    options.transport !== 'fetch' &&
    !options.fetch &&
    typeof XMLHttpRequest !== 'undefined';
  const response: UploadResponse = useXhr
    ? await new Promise<UploadResponse>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', signed.uploadUrl);
        for (const [key, value] of Object.entries(headers)) {
          xhr.setRequestHeader(key, value);
        }
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) onChunkProgress(event.loaded);
        };
        const onAbort = () => xhr.abort();
        signal.addEventListener('abort', onAbort, { once: true });
        const settle = (fn: () => void) => {
          signal.removeEventListener('abort', onAbort);
          fn();
        };
        xhr.onload = () =>
          settle(() =>
            resolve({
              status: xhr.status,
              body: parseUploadBody(xhr.responseText ?? ''),
            }),
          );
        xhr.onerror = () =>
          settle(() =>
            reject(
              new TypeError(
                'Cloudinary upload failed: network or CORS error reaching ' +
                  'api.cloudinary.com. Check your connection and try again.',
              ),
            ),
          );
        xhr.onabort = () =>
          settle(() =>
            reject(new DOMException('Upload aborted', 'AbortError')),
          );
        xhr.send(form);
      })
    : await (async () => {
        const fetchFn = options.fetch ?? globalThis.fetch;
        if (!fetchFn) throw new Error('No fetch implementation available.');
        const res = await fetchFn(signed.uploadUrl, {
          method: 'POST',
          headers,
          body: form,
          signal,
        });
        return { status: res.status, body: await parseAdapterResponse(res) };
      })();

  if (response.status < 200 || response.status >= 300) {
    throw cloudinaryError(response.status, response.body);
  }
  return response.body;
}

function isRetryable(err: unknown): boolean {
  if (err instanceof AdapterHttpError) {
    return err.status === 408 || err.status === 429 || err.status >= 500;
  }
  return err instanceof TypeError;
}

function abortableDelay(ms: number, signal: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Upload aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

interface ChunkSender {
  signed: NormalizedSignedUpload;
  /** Send one chunk (or the whole file when chunk is null),
   *  retrying transient failures and re-signing once on a 401. */
  send(
    filePart: Blob,
    chunk: { start: number; end: number } | null,
    onChunkProgress: (loadedInChunk: number) => void,
  ): Promise<unknown>;
}

/**
 * One signed upload session for one file: signs once, then sends
 * the whole file or sequential chunks under the same upload id.
 * Shared by the single-shot handler and the resumable adapter.
 */
async function createChunkSender(
  options: CloudinaryUploadOptions,
  file: File,
  fieldName: string,
  uploadId: string,
  signal: AbortSignal,
): Promise<ChunkSender> {
  const request = signRequestFor(options, file, fieldName, uploadId);
  let signed = await requestSignature(options, request, signal);
  const maxRetries = options.maxChunkRetries ?? 3;
  const retryDelayMs = options.retryDelayMs ?? 500;
  const maxRetryDelayMs = options.maxRetryDelayMs ?? 30_000;

  return {
    get signed() {
      return signed;
    },
    async send(filePart, chunk, onChunkProgress) {
      let resigned = false;
      for (let attempt = 0; ; attempt += 1) {
        try {
          return await postToCloudinary(
            options,
            signed,
            filePart,
            file.name,
            chunk && { uploadId, ...chunk, total: file.size },
            signal,
            onChunkProgress,
          );
        } catch (err) {
          if (signal.aborted) throw err;
          // Expired/invalid signature: re-sign with the same
          // upload id (a deterministic signer returns the same
          // public_id) and retry this chunk once.
          if (
            err instanceof AdapterHttpError &&
            err.status === 401 &&
            !resigned
          ) {
            resigned = true;
            signed = await requestSignature(options, request, signal);
            continue;
          }
          if (!isRetryable(err) || attempt >= maxRetries) throw err;
          await abortableDelay(
            Math.min(retryDelayMs * 2 ** attempt, maxRetryDelayMs),
            signal,
          );
        }
      }
    },
  };
}

function assertChunkSize(chunkSize: number): void {
  if (
    !Number.isFinite(chunkSize) ||
    chunkSize <= MIN_CLOUDINARY_CHUNK_SIZE ||
    chunkSize > MAX_CLOUDINARY_CHUNK_SIZE
  ) {
    throw new Error(
      `Cloudinary chunkSize must be > ${MIN_CLOUDINARY_CHUNK_SIZE} and ` +
        `≤ ${MAX_CLOUDINARY_CHUNK_SIZE} bytes (got ${chunkSize}).`,
    );
  }
}

function finalResult(body: unknown, file: File): FileUploadResult {
  const mapped = mapCloudinaryUploadResponse(body);
  if (!mapped.path && !mapped.url) {
    throw new Error(
      'Cloudinary upload finished without returning an asset (no public_id/secure_url).',
    );
  }
  return {
    ...mapped,
    name: mapped.name ?? file.name,
    size: mapped.size ?? file.size,
    type: file.type,
  };
}

/* ------------------------------------------------------------------ */
/* Public adapters                                                     */
/* ------------------------------------------------------------------ */

/**
 * Single-shot / auto-chunked Cloudinary handler for
 * `FileUpload upload={…}` or `useUpload({ upload: … })`.
 * Files above the chunk threshold upload in sequential chunks
 * with per-chunk retry; progress is real (XHR) when available.
 */
/** The handler `createCloudinaryUploadAdapter` returns: always
 *  resolves with the stored asset (never void / a bare path). */
export type CloudinaryUploadHandler = (
  ctx: FileUploadContext,
) => Promise<FileUploadResult>;

export function createCloudinaryUploadAdapter(
  options: CloudinaryUploadOptions = {},
): CloudinaryUploadHandler {
  const chunkSize = options.chunkSize ?? DEFAULT_CLOUDINARY_CHUNK_SIZE;
  assertChunkSize(chunkSize);
  const threshold = options.chunkThresholdBytes ?? chunkSize;

  return async (ctx: FileUploadContext): Promise<FileUploadResult> => {
    const { file, fieldName, onProgress, signal } = ctx;
    if (file.size === 0) {
      throw new Error('Cloudinary cannot upload an empty file.');
    }
    const uploadId = newUploadId();
    const sender = await createChunkSender(
      options,
      file,
      fieldName,
      uploadId,
      signal,
    );
    const chunked =
      options.chunked !== false &&
      file.size > chunkSize &&
      (options.chunked === true || file.size > threshold);

    if (!chunked) {
      const body = await sender.send(file, null, (loaded) =>
        onProgress(Math.min(loaded, file.size), file.size),
      );
      onProgress(file.size, file.size);
      return finalResult(body, file);
    }

    let finalBody: unknown = null;
    for (let start = 0; start < file.size; start += chunkSize) {
      const end = Math.min(start + chunkSize, file.size);
      const body = await sender.send(
        file.slice(start, end),
        { start, end },
        (loaded) => onProgress(Math.min(start + loaded, file.size), file.size),
      );
      const done =
        body && typeof body === 'object'
          ? (body as { done?: unknown }).done
          : undefined;
      if (end < file.size) {
        // Intermediate chunk: Cloudinary answers { done: false }.
        if (done === true) {
          throw new Error(
            'Cloudinary marked the upload done before the final chunk was sent.',
          );
        }
      } else {
        if (done === false) {
          throw new Error(
            'Cloudinary did not finish the chunked upload on the final chunk.',
          );
        }
        finalBody = body;
      }
      onProgress(end, file.size);
    }
    return finalResult(finalBody, file);
  };
}

/**
 * Cloudinary transport for FileUpload's resumable controller:
 *
 *   <FileUpload upload={createCloudinaryResumableAdapter({ signUrl })} />
 *
 * Pause/resume/cancel/retry controls and the persisted session
 * come from the controller; chunks are Cloudinary chunked-upload
 * requests under one X-Unique-Upload-Id (the persisted session
 * id, so a resumed session keeps addressing the same partial
 * upload and a deterministic signer re-issues the same
 * public_id). Cloudinary has no status/abort endpoint for
 * partial uploads: status trusts the persisted offset, and
 * cancel only drops the local session.
 */
export function createCloudinaryResumableAdapter(
  options: CloudinaryUploadOptions & ResumableUploadOptions = {},
): ResumableUploadAdapter {
  const chunkSize = options.chunkSize ?? DEFAULT_CLOUDINARY_CHUNK_SIZE;
  assertChunkSize(chunkSize);
  const sessions = new Map<
    string,
    { sender: ChunkSender; result?: FileUploadResult }
  >();

  const senderFor = async (
    file: File,
    fieldName: string,
    uploadId: string,
    signal: AbortSignal,
  ): Promise<ChunkSender> => {
    const existing = sessions.get(uploadId);
    if (existing) return existing.sender;
    const sender = await createChunkSender(
      options,
      file,
      fieldName,
      uploadId,
      signal,
    );
    sessions.set(uploadId, { sender });
    return sender;
  };

  return {
    ...options,
    chunkSize,
    async init(ctx) {
      if (ctx.file.size === 0) {
        throw new Error('Cloudinary cannot upload an empty file.');
      }
      // The persisted session id IS the X-Unique-Upload-Id, so
      // resuming after a reload continues the same partial upload.
      const uploadId = ctx.persistedSession?.sessionId ?? newUploadId();
      await senderFor(ctx.file, ctx.fieldName, uploadId, ctx.signal);
      return { sessionId: uploadId };
    },
    async uploadChunk(ctx) {
      const isFinal = ctx.offset + ctx.chunk.size >= ctx.totalSize;
      if (!isFinal && ctx.chunk.size <= MIN_CLOUDINARY_CHUNK_SIZE) {
        throw new Error(
          `Cloudinary chunks must exceed ${MIN_CLOUDINARY_CHUNK_SIZE} bytes ` +
            'except the last one; raise resumable chunkSize.',
        );
      }
      const sender = await senderFor(
        ctx.file,
        'file',
        ctx.sessionId,
        ctx.signal,
      );
      // A file that fits in one chunk is a plain single-shot
      // upload: sending X-Unique-Upload-Id/Content-Range for a
      // sub-5MB "chunk" puts Cloudinary in chunked mode, which
      // rejects small first chunks. Chunk headers are only for
      // genuinely multi-chunk files.
      const singleShot = ctx.offset === 0 && isFinal;
      const body = await sender.send(
        ctx.chunk,
        singleShot
          ? null
          : { start: ctx.offset, end: ctx.offset + ctx.chunk.size },
        ctx.onChunkProgress,
      );
      const done =
        body && typeof body === 'object'
          ? (body as { done?: unknown }).done
          : undefined;
      if (isFinal) {
        if (done === false) {
          throw new Error(
            'Cloudinary did not finish the chunked upload on the final chunk.',
          );
        }
        const session = sessions.get(ctx.sessionId);
        if (session) session.result = finalResult(body, ctx.file);
      } else if (done === true) {
        throw new Error(
          'Cloudinary marked the upload done before the final chunk was sent.',
        );
      }
      return { uploadedBytes: ctx.offset + ctx.chunk.size };
    },
    // No Cloudinary status endpoint for partial uploads: the
    // controller's persisted offset is the resume point.
    async status() {
      return {};
    },
    async complete(ctx) {
      const result = sessions.get(ctx.sessionId)?.result;
      sessions.delete(ctx.sessionId);
      if (!result) {
        throw new Error(
          'Cloudinary returned no final asset for this upload. If every chunk ' +
            'already landed in an earlier session, remove the file and upload ' +
            'it again — Cloudinary cannot report a partial upload\'s state.',
        );
      }
      return result;
    },
    async abort(ctx) {
      // No server-side abort for partial chunked uploads; the
      // local session is dropped and Cloudinary discards the
      // partial upload on its side.
      sessions.delete(ctx.sessionId);
    },
  };
}
