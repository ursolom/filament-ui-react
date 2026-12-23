/**
 * Resumable chunked uploads for FileUpload — additive transport.
 *
 * The existing single-shot upload (`upload: { url }` POSTing
 * FormData, or a handler function) is unchanged. This module adds
 * an opt-in resumable transport with three ways to connect a
 * backend, all behind the same controller (progress, pause,
 * resume, cancel, retry):
 *
 * 1. Chunked endpoints (declarative):
 *
 *      <FileUpload resumable upload={{
 *        initUrl: '/api/uploads/init',
 *        chunkUrl: '/api/uploads/{uploadId}/chunks/{index}',
 *        statusUrl: '/api/uploads/{uploadId}',
 *        completeUrl: '/api/uploads/{uploadId}/complete',
 *        abortUrl: '/api/uploads/{uploadId}',
 *        chunkSize: 5 * 1024 * 1024,
 *        checksum: true,
 *      }} />
 *
 *    Contract (JSON unless noted; `{uploadId}`, `{sessionId}`,
 *    `{uploadKey}`, `{index}` and `{offset}` placeholders are
 *    filled in URL templates):
 *
 *      POST initUrl
 *        { uploadKey, fileName, size, type, lastModified,
 *          fieldName, chunkSize, totalChunks, checksum? }
 *        -> { uploadId, uploadedBytes?, uploadedChunks?,
 *             chunkSize?, expiresAt? }
 *        Re-POSTing the same uploadKey must return the existing
 *        session (that is what makes resume-after-reload work
 *        even if localStorage was cleared).
 *      PUT|PATCH chunkUrl   (raw chunk bytes, not FormData)
 *        headers: X-Upload-Key, X-Chunk-Index, X-Chunk-Offset,
 *                 X-Chunk-Size, X-Total-Chunks, X-Total-Size,
 *                 X-Chunk-Sha256 (when checksum is on)
 *        -> 200/204, optionally { uploadedBytes, uploadedChunks }
 *        409 when the offset does not match the server: the
 *        client re-reads status and continues from there.
 *      GET statusUrl
 *        -> { uploadedBytes } or { offset } or
 *           { uploadedChunks: [0, 1, 3] } (out-of-order safe:
 *           only the missing chunks are sent)
 *      POST completeUrl
 *        { uploadKey, uploadId, fileName, size, type,
 *          totalChunks, checksum? }
 *        -> { id, url, path, … } (same mapping as the
 *           single-shot endpoint; must be idempotent)
 *      DELETE abortUrl -> discards the partial upload.
 *
 *    Shorthand: `resumable` + a plain endpoint `{ url: '/api/uploads' }`
 *    derives init/chunk/status/complete/abort as
 *    `/api/uploads/init`, `/api/uploads/{uploadId}/chunks/{index}`,
 *    `/api/uploads/{uploadId}`, `/api/uploads/{uploadId}/complete`
 *    and `DELETE /api/uploads/{uploadId}`.
 *
 * 2. tus 1.0 (https://tus.io/protocols/resumable-upload):
 *
 *      upload={{ protocol: 'tus', endpoint: '/api/files',
 *                chunkSize: 5 * 1024 * 1024, checksum: true }}
 *
 *    Creation (POST + Upload-Length/Upload-Metadata), HEAD for
 *    the offset, PATCH `application/offset+octet-stream` chunks,
 *    DELETE termination on cancel, and the checksum extension
 *    (`Upload-Checksum: sha256 <base64>`) when checksum is on.
 *    The server must expose `Location` and `Upload-Offset` via
 *    CORS (`Access-Control-Expose-Headers`) for cross-origin use.
 *    tus has no "complete" call: pass `completeUrl` to finalize
 *    in your app (POST { uploadKey, uploadUrl, fileName, size,
 *    type, checksum? } -> { id, url, path }) or the result is
 *    `{ id: uploadUrl, url: uploadUrl }`.
 *
 * 3. A custom adapter object implementing init / uploadChunk /
 *    status / complete / abort over any transport (signed URLs,
 *    S3 multipart, your API client) — see ResumableUploadAdapter.
 *
 * Sessions persist in localStorage (upload key, session id,
 * offset, file fingerprint, checksum), so after an interruption
 * or a page reload, re-selecting the same file resumes from the
 * server-confirmed offset instead of starting over. The File
 * itself cannot be persisted by the browser; the user must
 * re-select it (FileUpload shows the interrupted sessions).
 * Pass an explicit `uploadKey` when the file identity must
 * survive renames or image transforms (which change
 * lastModified), or `persist: false` to keep the session in
 * memory only.
 */

import {
  AdapterHttpError,
  adapterErrorMessage,
  fillUrlTemplate,
  mapUploadResponse,
  resolveAdapterHeaders,
  type AdapterHeaders,
  type FileUploadContext,
  type FileUploadEndpoint,
  type FileUploadHandler,
  type FileUploadResult,
} from '../../adapters';

/* ------------------------------------------------------------------ */
/* Public types                                                        */
/* ------------------------------------------------------------------ */

export type ResumableUploadProtocol = 'chunked' | 'tus';

export type ResumableUploadStatus =
  | 'idle'
  | 'initializing'
  | 'uploading'
  | 'paused'
  | 'completing'
  | 'completed'
  | 'failed'
  | 'cancelled';

export interface ResumableUploadProgress {
  /** Bytes the server has confirmed (plus in-flight chunk bytes
   *  when the XHR transport reports them). */
  loaded: number;
  total: number;
  /** 0..100, one decimal at most. */
  percent: number;
  /** Index of the chunk currently / next to be sent. */
  chunkIndex: number;
  totalChunks: number;
  uploadedChunks: number;
}

export interface ResumableUploadSnapshot {
  uploadKey: string;
  sessionId?: string;
  fileName: string;
  size: number;
  type: string;
  status: ResumableUploadStatus;
  progress: ResumableUploadProgress;
  checksum?: string;
  error?: Error;
}

/** What is persisted between page loads. Never contains file bytes. */
export interface ResumableUploadSession {
  uploadKey: string;
  /** Server session id (chunked) or upload URL (tus). */
  sessionId: string;
  protocol: ResumableUploadProtocol;
  fileName: string;
  size: number;
  type: string;
  lastModified: number;
  fieldName?: string;
  chunkSize: number;
  uploadedBytes: number;
  uploadedChunks?: number[];
  checksum?: string;
  createdAt: number;
  updatedAt: number;
  expiresAt?: number;
}

/** Session persistence. The default is localStorage; inject your
 *  own (IndexedDB, a server-side draft record, tests). */
export interface ResumableUploadStorage {
  get(uploadKey: string): ResumableUploadSession | null | Promise<ResumableUploadSession | null>;
  set(session: ResumableUploadSession): void | Promise<void>;
  remove(uploadKey: string): void | Promise<void>;
  list?(): ResumableUploadSession[] | Promise<ResumableUploadSession[]>;
}

export interface ResumableUploadOptions {
  /** Bytes per chunk (default 5 MiB). A resumed session keeps
   *  the chunk size it was created with. */
  chunkSize?: number;
  /** true / 'sha-256': hash the whole file with crypto.subtle,
   *  send it at init/complete, and send a per-chunk digest
   *  (X-Chunk-Sha256 header, or tus Upload-Checksum). Note the
   *  whole-file hash reads the file into memory once. */
  checksum?: boolean | 'sha-256';
  /** Persist the session so a reload can resume (default true). */
  persist?: boolean;
  storage?: ResumableUploadStorage;
  storageKeyPrefix?: string;
  /** Stable identity for this upload. Default: derived from the
   *  endpoint, field name, file name, size, type and
   *  lastModified, so re-selecting the same file resumes. */
  uploadKey?: string | ((file: File) => string);
  /** Automatic retries per chunk on network/5xx/429 (default 3). */
  maxChunkRetries?: number;
  /** First retry delay; doubles per attempt (default 500ms). */
  retryDelayMs?: number;
  maxRetryDelayMs?: number;
  /** Chunk transport. 'xhr' (default when available) reports
   *  in-flight chunk progress; 'fetch' reports per chunk. An
   *  injected `fetch` is used for every request. */
  transport?: 'xhr' | 'fetch';
  fetch?: typeof fetch;
  /** Drop persisted sessions older than this (default 7 days). */
  sessionTtlMs?: number;
  fieldName?: string;
  onProgress?: (progress: ResumableUploadProgress) => void;
  onStatusChange?: (
    status: ResumableUploadStatus,
    snapshot: ResumableUploadSnapshot,
  ) => void;
}

/** Context handed to a custom adapter's init. */
export interface ResumableUploadInitContext {
  file: File;
  uploadKey: string;
  fieldName: string;
  chunkSize: number;
  totalChunks: number;
  checksum?: string;
  /** Session restored from storage, when resuming. Return its
   *  sessionId from init (after validating server-side) or a
   *  fresh one to restart. */
  persistedSession: ResumableUploadSession | null;
  signal: AbortSignal;
}

export interface ResumableUploadChunkContext {
  file: File;
  /** The exact bytes to send: file.slice(offset, offset + size). */
  chunk: Blob;
  uploadKey: string;
  sessionId: string;
  index: number;
  offset: number;
  totalChunks: number;
  totalSize: number;
  /** Hex SHA-256 of this chunk, when checksum is on. */
  chunkChecksum?: string;
  signal: AbortSignal;
  /** Report in-flight bytes of this chunk (0..chunk.size). */
  onChunkProgress: (loadedInChunk: number) => void;
}

export interface ResumableUploadSessionContext {
  file: File;
  uploadKey: string;
  sessionId: string;
  fieldName: string;
  checksum?: string;
  signal: AbortSignal;
}

/** Server-confirmed state returned by init / chunk / status. */
export interface ResumableUploadServerState {
  sessionId?: string;
  uploadId?: string | number;
  uploadedBytes?: number;
  offset?: number;
  uploadedChunks?: number[];
  receivedChunks?: number[];
  chunkSize?: number;
  expiresAt?: number | string;
  /** Set when the server already has the finished file. */
  result?: FileUploadResult | string;
}

/**
 * Custom backend adapter. `init` and `uploadChunk` are required;
 * without `status` the persisted offset is trusted on resume,
 * without `complete` the last chunk's state (or a bare
 * `{ id: sessionId }`) is the result, and without `abort`
 * cancelling only clears the local session.
 */
export interface ResumableUploadAdapter extends ResumableUploadOptions {
  protocol?: ResumableUploadProtocol;
  init: (
    ctx: ResumableUploadInitContext,
  ) => Promise<ResumableUploadServerState | string>;
  uploadChunk: (
    ctx: ResumableUploadChunkContext,
  ) => Promise<ResumableUploadServerState | void>;
  status?: (
    ctx: ResumableUploadSessionContext,
  ) => Promise<ResumableUploadServerState>;
  complete?: (
    ctx: ResumableUploadSessionContext,
  ) => Promise<FileUploadResult | string | void>;
  abort?: (ctx: ResumableUploadSessionContext) => Promise<void> | void;
  /** Stored-file delete endpoint, as on FileUploadEndpoint. */
  deleteUrl?: string | ((item: { id: string; path?: string }) => string);
  deleteMethod?: string;
}

interface ResumableEndpointCommon extends ResumableUploadOptions {
  headers?: AdapterHeaders;
  credentials?: RequestCredentials;
  deleteUrl?: string | ((item: { id: string; path?: string }) => string);
  deleteMethod?: string;
}

/** Declarative chunked endpoints (contract in the module doc). */
export interface ResumableChunkedEndpoint extends ResumableEndpointCommon {
  protocol?: 'chunked';
  /** Base URL shorthand: derives init/chunk/status/complete/abort
   *  under it (see module doc) for any URL not given explicitly. */
  url?: string;
  initUrl?: string;
  chunkUrl?: string;
  statusUrl?: string;
  completeUrl?: string;
  abortUrl?: string;
  initMethod?: string;
  /** Default 'PUT'. */
  chunkMethod?: string;
  statusMethod?: string;
  completeMethod?: string;
  abortMethod?: string;
  /** Extra JSON fields merged into the init body. */
  data?:
    | Record<string, unknown>
    | ((file: File) => Record<string, unknown>);
  mapInitResponse?: (body: unknown) => ResumableUploadServerState;
  mapStatusResponse?: (body: unknown) => ResumableUploadServerState;
  mapCompleteResponse?: (
    body: unknown,
  ) => FileUploadResult | string;
}

/** Declarative tus 1.0 endpoint (see module doc). */
export interface ResumableTusEndpoint extends ResumableEndpointCommon {
  protocol: 'tus';
  /** tus creation endpoint. `url` is accepted as an alias. */
  endpoint?: string;
  url?: string;
  /** Extra Upload-Metadata pairs (filename/filetype/uploadKey and
   *  checksum are always sent). */
  metadata?:
    | Record<string, string>
    | ((file: File) => Record<string, string>);
  /** Optional app finalize call after the last PATCH. */
  completeUrl?: string;
  completeMethod?: string;
  mapCompleteResponse?: (
    body: unknown,
  ) => FileUploadResult | string;
}

export type ResumableUploadEndpoint =
  | ResumableChunkedEndpoint
  | ResumableTusEndpoint;

/** Anything that can drive a resumable upload. */
export type ResumableUploadSource =
  | ResumableUploadAdapter
  | ResumableUploadEndpoint;

/**
 * The FileUpload `resumable` prop: `true` (derive endpoints from
 * a plain `{ url }` upload endpoint, or use the resumable source
 * passed as `upload`), an options object, or an options object
 * carrying its own `endpoint` / `adapter`.
 */
export type ResumableUploadProp =
  | boolean
  | (ResumableUploadOptions & {
      endpoint?: ResumableUploadEndpoint;
      adapter?: ResumableUploadAdapter;
    })
  | ResumableUploadSource;

export interface ResumableUploadResult extends FileUploadResult {
  uploadKey: string;
  sessionId?: string;
  checksum?: string;
}

export class ResumableUploadCancelledError extends Error {
  constructor(message = 'Upload cancelled') {
    super(message);
    this.name = 'ResumableUploadCancelledError';
  }
}

export interface ResumableUploadController {
  readonly uploadKey: string;
  readonly sessionId: string | undefined;
  readonly status: ResumableUploadStatus;
  readonly progress: ResumableUploadProgress;
  snapshot(): ResumableUploadSnapshot;
  /** Start (or join the in-flight run). Resolves with the stored
   *  file result; rejects on failure/cancel. The persisted
   *  session survives a failure, so retry()/resume() continue
   *  from the server offset. */
  start(): Promise<ResumableUploadResult>;
  /** Stop sending chunks (aborts the in-flight chunk). The
   *  start() promise stays pending until resume/cancel. */
  pause(): void;
  /** Resume a paused upload, or (re)start an idle/failed one. */
  resume(): Promise<ResumableUploadResult>;
  /** Re-run after a failure, resuming from the server offset. */
  retry(): Promise<ResumableUploadResult>;
  /** Abort server-side (abort endpoint / tus DELETE), clear the
   *  persisted session and reject start(). */
  cancel(): Promise<void>;
  /** Stop this controller without touching the server session:
   *  start() rejects, the persisted session stays resumable by a
   *  new controller (UI unmount / item removal). */
  detach(): void;
}

export const DEFAULT_RESUMABLE_CHUNK_SIZE = 5 * 1024 * 1024;
export const RESUMABLE_UPLOAD_STORAGE_PREFIX =
  'filament-ui-react:resumable-upload:';

/* ------------------------------------------------------------------ */
/* Storage                                                             */
/* ------------------------------------------------------------------ */

export function createLocalStorageResumableUploadStorage(
  prefix: string = RESUMABLE_UPLOAD_STORAGE_PREFIX,
): ResumableUploadStorage {
  const store = (): Storage | null => {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch {
      return null;
    }
  };
  return {
    get(uploadKey) {
      const raw = store()?.getItem(prefix + uploadKey);
      if (!raw) return null;
      try {
        return JSON.parse(raw) as ResumableUploadSession;
      } catch {
        return null;
      }
    },
    set(session) {
      try {
        store()?.setItem(
          prefix + session.uploadKey,
          JSON.stringify(session),
        );
      } catch {
        /* quota / private mode: resume degrades to in-memory */
      }
    },
    remove(uploadKey) {
      try {
        store()?.removeItem(prefix + uploadKey);
      } catch {
        /* ignore */
      }
    },
    list() {
      const local = store();
      if (!local) return [];
      const sessions: ResumableUploadSession[] = [];
      for (let i = 0; i < local.length; i += 1) {
        const key = local.key(i);
        if (!key?.startsWith(prefix)) continue;
        try {
          const parsed = JSON.parse(
            local.getItem(key) ?? '',
          ) as ResumableUploadSession;
          if (parsed?.uploadKey) sessions.push(parsed);
        } catch {
          /* skip corrupt entries */
        }
      }
      return sessions.sort((a, b) => b.updatedAt - a.updatedAt);
    },
  };
}

export function createMemoryResumableUploadStorage(): ResumableUploadStorage {
  const sessions = new Map<string, ResumableUploadSession>();
  return {
    get: (uploadKey) => sessions.get(uploadKey) ?? null,
    set: (session) => {
      sessions.set(session.uploadKey, { ...session });
    },
    remove: (uploadKey) => {
      sessions.delete(uploadKey);
    },
    list: () =>
      [...sessions.values()].sort((a, b) => b.updatedAt - a.updatedAt),
  };
}

/** Sessions left behind by interrupted uploads (e.g. to prompt
 *  "re-select X to resume" after a reload). */
export async function listPersistedResumableUploads(
  storage?: ResumableUploadStorage,
  storageKeyPrefix?: string,
): Promise<ResumableUploadSession[]> {
  const store =
    storage ??
    createLocalStorageResumableUploadStorage(storageKeyPrefix);
  return (await store.list?.()) ?? [];
}

export async function discardPersistedResumableUpload(
  uploadKey: string,
  storage?: ResumableUploadStorage,
  storageKeyPrefix?: string,
): Promise<void> {
  const store =
    storage ??
    createLocalStorageResumableUploadStorage(storageKeyPrefix);
  await store.remove(uploadKey);
}

/* ------------------------------------------------------------------ */
/* Checksum + identity helpers                                         */
/* ------------------------------------------------------------------ */

function bufferToHex(buffer: ArrayBuffer): string {
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

async function sha256(blob: Blob): Promise<ArrayBuffer> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error(
      'Checksum requires crypto.subtle (a secure context: https or localhost).',
    );
  }
  return subtle.digest('SHA-256', await blob.arrayBuffer());
}

/** Hex SHA-256 of a file/blob via crypto.subtle. */
export async function computeFileChecksum(file: Blob): Promise<string> {
  return bufferToHex(await sha256(file));
}

function fingerprint(value: string): string {
  // FNV-1a: a stable, non-cryptographic identity hash. Collisions
  // only risk resuming the wrong session, which the server-side
  // size/checksum validation in init is expected to reject.
  let hash = 0x811c9dc5;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

function sourceIdentity(source: ResumableUploadSource): string {
  if (isResumableUploadAdapter(source)) return 'adapter';
  if (source.protocol === 'tus') {
    return `tus:${source.endpoint ?? source.url ?? ''}`;
  }
  return `chunked:${source.initUrl ?? source.url ?? ''}`;
}

/** The default upload key for a file (exported for tests and for
 *  matching persisted sessions before an upload starts). */
export function deriveResumableUploadKey(
  file: File,
  source: ResumableUploadSource,
  fieldName = '',
): string {
  return fingerprint(
    [
      sourceIdentity(source),
      fieldName,
      file.name,
      file.size,
      file.type,
      file.lastModified,
    ].join('|'),
  );
}

export function isResumableUploadAdapter(
  value: unknown,
): value is ResumableUploadAdapter {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.init === 'function' &&
    typeof record.uploadChunk === 'function'
  );
}

export function isResumableUploadEndpoint(
  value: unknown,
): value is ResumableUploadEndpoint {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  return (
    record.protocol === 'tus' ||
    typeof record.initUrl === 'string' ||
    typeof record.chunkUrl === 'string'
  );
}

export function isResumableUploadSource(
  value: unknown,
): value is ResumableUploadSource {
  return isResumableUploadAdapter(value) || isResumableUploadEndpoint(value);
}

/** Derive chunked endpoints from a plain single-shot endpoint. */
export function resumableEndpointFromUploadEndpoint(
  endpoint: FileUploadEndpoint,
): ResumableChunkedEndpoint {
  const base = endpoint.url.replace(/\/+$/, '');
  return {
    protocol: 'chunked',
    url: base,
    headers: endpoint.headers,
    credentials: endpoint.credentials,
    deleteUrl: endpoint.deleteUrl,
    deleteMethod: endpoint.deleteMethod,
  };
}

/**
 * Resolve the effective resumable source + options from the
 * FileUpload/useUpload `upload` and `resumable` props. Returns
 * null when resumable upload is not configured (the caller then
 * keeps the existing single-shot behaviour).
 */
export function resolveResumableUpload(
  upload: unknown,
  resumable: ResumableUploadProp | undefined,
): { source: ResumableUploadSource; options: ResumableUploadOptions } | null {
  if (resumable && typeof resumable === 'object') {
    if (isResumableUploadSource(resumable)) {
      return { source: resumable, options: {} };
    }
    const { endpoint, adapter, ...options } = resumable;
    const source = adapter ?? endpoint;
    if (source) return { source, options };
    if (isResumableUploadSource(upload)) {
      return { source: upload, options };
    }
    if (upload && typeof upload === 'object' && 'url' in upload) {
      return {
        source: resumableEndpointFromUploadEndpoint(
          upload as FileUploadEndpoint,
        ),
        options,
      };
    }
    return null;
  }
  if (isResumableUploadSource(upload)) {
    // A resumable source passed as `upload` opts in by itself,
    // unless explicitly disabled with resumable={false}.
    return resumable === false ? null : { source: upload, options: {} };
  }
  if (resumable === true && upload && typeof upload === 'object' && 'url' in upload) {
    return {
      source: resumableEndpointFromUploadEndpoint(
        upload as FileUploadEndpoint,
      ),
      options: {},
    };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* HTTP plumbing (fetch for control calls, XHR for chunk progress)     */
/* ------------------------------------------------------------------ */

interface HttpResponse {
  status: number;
  header(name: string): string | null;
  body: unknown;
}

interface HttpRequest {
  url: string;
  method: string;
  headers?: Record<string, string>;
  body?: BodyInit | null;
  signal: AbortSignal;
  credentials?: RequestCredentials;
  /** Chunk uploads only: enables the XHR transport + progress. */
  onUploadProgress?: (loaded: number) => void;
}

function parseBody(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function abortError(): Error {
  return new DOMException('Upload aborted', 'AbortError');
}

class HttpTransport {
  constructor(private readonly options: ResumableUploadOptions) {}

  async request(request: HttpRequest): Promise<HttpResponse> {
    const useXhr =
      request.onUploadProgress !== undefined &&
      !this.options.fetch &&
      this.options.transport !== 'fetch' &&
      typeof XMLHttpRequest !== 'undefined';
    return useXhr ? this.xhr(request) : this.fetch(request);
  }

  private async fetch(request: HttpRequest): Promise<HttpResponse> {
    const fetchFn = this.options.fetch ?? globalThis.fetch;
    if (!fetchFn) throw new Error('No fetch implementation available.');
    const response = await fetchFn(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body ?? undefined,
      signal: request.signal,
      credentials: request.credentials,
    });
    const text = await response.text().catch(() => '');
    return {
      status: response.status,
      header: (name) => response.headers?.get?.(name) ?? null,
      body: parseBody(text),
    };
  }

  private xhr(request: HttpRequest): Promise<HttpResponse> {
    return new Promise<HttpResponse>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(request.method, request.url);
      if (request.credentials === 'include') xhr.withCredentials = true;
      for (const [key, value] of Object.entries(request.headers ?? {})) {
        xhr.setRequestHeader(key, value);
      }
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          request.onUploadProgress?.(event.loaded);
        }
      };
      const onAbort = () => xhr.abort();
      request.signal.addEventListener('abort', onAbort, { once: true });
      const settle = (fn: () => void) => {
        request.signal.removeEventListener('abort', onAbort);
        fn();
      };
      xhr.onload = () =>
        settle(() =>
          resolve({
            status: xhr.status,
            header: (name) => xhr.getResponseHeader(name),
            body: parseBody(xhr.responseText ?? ''),
          }),
        );
      xhr.onerror = () =>
        settle(() =>
          reject(new TypeError('Upload failed. Check your connection.')),
        );
      xhr.onabort = () => settle(() => reject(abortError()));
      xhr.send((request.body ?? null) as XMLHttpRequestBodyInit | null);
    });
  }
}

function throwForStatus(response: HttpResponse): void {
  if (response.status >= 200 && response.status < 300) return;
  throw new AdapterHttpError(
    response.status,
    response.body,
    adapterErrorMessage(response.status, response.body),
  );
}

function stateFromBody(body: unknown): ResumableUploadServerState {
  if (!body || typeof body !== 'object') return {};
  const record = body as Record<string, unknown>;
  const inner =
    record.data && typeof record.data === 'object' && !Array.isArray(record.data)
      ? (record.data as Record<string, unknown>)
      : record;
  const number = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value) ? value : undefined;
  const chunks = (value: unknown) =>
    Array.isArray(value)
      ? value.filter((v): v is number => typeof v === 'number')
      : undefined;
  return {
    sessionId:
      typeof inner.sessionId === 'string'
        ? inner.sessionId
        : typeof inner.uploadId === 'string'
          ? inner.uploadId
          : undefined,
    uploadId:
      typeof inner.uploadId === 'string' ||
      typeof inner.uploadId === 'number'
        ? inner.uploadId
        : typeof inner.id === 'string' || typeof inner.id === 'number'
          ? inner.id
          : undefined,
    uploadedBytes: number(inner.uploadedBytes ?? inner.uploaded_bytes),
    offset: number(inner.offset),
    uploadedChunks: chunks(inner.uploadedChunks ?? inner.uploaded_chunks),
    receivedChunks: chunks(inner.receivedChunks ?? inner.received_chunks),
    chunkSize: number(inner.chunkSize ?? inner.chunk_size),
    expiresAt:
      typeof inner.expiresAt === 'string' ||
      typeof inner.expiresAt === 'number'
        ? inner.expiresAt
        : undefined,
  };
}

/* ------------------------------------------------------------------ */
/* Endpoint sources -> adapter contract                                */
/* ------------------------------------------------------------------ */

function chunkedUrls(endpoint: ResumableChunkedEndpoint) {
  const base = endpoint.url?.replace(/\/+$/, '');
  const derive = (suffix: string) => (base ? `${base}${suffix}` : undefined);
  return {
    initUrl: endpoint.initUrl ?? derive('/init'),
    chunkUrl: endpoint.chunkUrl ?? derive('/{uploadId}/chunks/{index}'),
    statusUrl: endpoint.statusUrl ?? derive('/{uploadId}'),
    completeUrl: endpoint.completeUrl ?? derive('/{uploadId}/complete'),
    abortUrl: endpoint.abortUrl ?? derive('/{uploadId}'),
  };
}

function createChunkedAdapter(
  endpoint: ResumableChunkedEndpoint,
  transport: HttpTransport,
): ResumableUploadAdapter {
  const urls = chunkedUrls(endpoint);
  if (!urls.initUrl || !urls.chunkUrl) {
    throw new Error(
      'Resumable chunked endpoint needs initUrl + chunkUrl (or a base url).',
    );
  }
  const headers = async (extra: Record<string, string> = {}) => ({
    ...(await resolveAdapterHeaders(endpoint.headers)),
    ...extra,
  });
  const fill = (template: string, ctx: { uploadKey: string; sessionId?: string }, index?: number, offset?: number) =>
    fillUrlTemplate(template, {
      uploadId: ctx.sessionId,
      sessionId: ctx.sessionId,
      uploadKey: ctx.uploadKey,
      index,
      offset,
    });

  return {
    async init(ctx) {
      const extra =
        typeof endpoint.data === 'function'
          ? endpoint.data(ctx.file)
          : (endpoint.data ?? {});
      const response = await transport.request({
        url: urls.initUrl!,
        method: endpoint.initMethod ?? 'POST',
        headers: await headers({ 'Content-Type': 'application/json' }),
        credentials: endpoint.credentials,
        signal: ctx.signal,
        body: JSON.stringify({
          uploadKey: ctx.uploadKey,
          filename: ctx.file.name,
          fileName: ctx.file.name,
          name: ctx.file.name,
          size: ctx.file.size,
          type: ctx.file.type,
          mimeType: ctx.file.type,
          contentType: ctx.file.type,
          lastModified: ctx.file.lastModified,
          fieldName: ctx.fieldName,
          chunkSize: ctx.chunkSize,
          totalChunks: ctx.totalChunks,
          ...(ctx.checksum && { checksum: ctx.checksum }),
          ...(ctx.persistedSession && {
            sessionId: ctx.persistedSession.sessionId,
          }),
          ...extra,
        }),
      });
      throwForStatus(response);
      return endpoint.mapInitResponse
        ? endpoint.mapInitResponse(response.body)
        : stateFromBody(response.body);
    },
    async uploadChunk(ctx) {
      const response = await transport.request({
        url: fill(urls.chunkUrl!, ctx, ctx.index, ctx.offset),
        method: endpoint.chunkMethod ?? 'PUT',
        headers: await headers({
          'Content-Type': ctx.file.type || 'application/octet-stream',
          'X-Upload-Key': ctx.uploadKey,
          'X-Session-Id': ctx.sessionId,
          'X-Chunk-Index': String(ctx.index),
          'X-Chunk-Offset': String(ctx.offset),
          'X-Chunk-Size': String(ctx.chunk.size),
          'X-Total-Chunks': String(ctx.totalChunks),
          'X-Total-Size': String(ctx.totalSize),
          ...(ctx.chunkChecksum && {
            'X-Chunk-Sha256': ctx.chunkChecksum,
          }),
        }),
        credentials: endpoint.credentials,
        signal: ctx.signal,
        body: ctx.chunk,
        onUploadProgress: ctx.onChunkProgress,
      });
      throwForStatus(response);
      return stateFromBody(response.body);
    },
    async status(ctx) {
      if (!urls.statusUrl) return {};
      const response = await transport.request({
        url: fill(urls.statusUrl, ctx),
        method: endpoint.statusMethod ?? 'GET',
        headers: await headers(),
        credentials: endpoint.credentials,
        signal: ctx.signal,
      });
      throwForStatus(response);
      return endpoint.mapStatusResponse
        ? endpoint.mapStatusResponse(response.body)
        : stateFromBody(response.body);
    },
    async complete(ctx) {
      if (!urls.completeUrl) return undefined;
      const response = await transport.request({
        url: fill(urls.completeUrl, ctx),
        method: endpoint.completeMethod ?? 'POST',
        headers: await headers({ 'Content-Type': 'application/json' }),
        credentials: endpoint.credentials,
        signal: ctx.signal,
        body: JSON.stringify({
          uploadKey: ctx.uploadKey,
          uploadId: ctx.sessionId,
          sessionId: ctx.sessionId,
          fileName: ctx.file.name,
          size: ctx.file.size,
          type: ctx.file.type,
          fieldName: ctx.fieldName,
          ...(ctx.checksum && { checksum: ctx.checksum }),
        }),
      });
      throwForStatus(response);
      return endpoint.mapCompleteResponse
        ? endpoint.mapCompleteResponse(response.body)
        : mapUploadResponse(response.body);
    },
    async abort(ctx) {
      if (!urls.abortUrl) return;
      const response = await transport.request({
        url: fill(urls.abortUrl, ctx),
        method: endpoint.abortMethod ?? 'DELETE',
        headers: await headers(),
        credentials: endpoint.credentials,
        signal: ctx.signal,
      });
      if (response.status !== 404 && response.status !== 410) {
        throwForStatus(response);
      }
    },
  };
}

const TUS_VERSION = '1.0.0';

function tusMetadataValue(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function createTusAdapter(
  endpoint: ResumableTusEndpoint,
  transport: HttpTransport,
): ResumableUploadAdapter {
  const creationUrl = endpoint.endpoint ?? endpoint.url;
  if (!creationUrl) {
    throw new Error('tus endpoint needs `endpoint` (or `url`).');
  }
  const headers = async (extra: Record<string, string> = {}) => ({
    ...(await resolveAdapterHeaders(endpoint.headers)),
    'Tus-Resumable': TUS_VERSION,
    ...extra,
  });
  const absolute = (location: string) =>
    new URL(location, creationUrl.startsWith('http') ? creationUrl : globalThis.location?.href ?? 'http://localhost/').toString();

  const head = async (uploadUrl: string, signal: AbortSignal) => {
    const response = await transport.request({
      url: uploadUrl,
      method: 'HEAD',
      headers: await headers(),
      credentials: endpoint.credentials,
      signal,
    });
    throwForStatus(response);
    const offset = Number(response.header('Upload-Offset') ?? 0);
    return { sessionId: uploadUrl, offset: Number.isFinite(offset) ? offset : 0 };
  };

  return {
    async init(ctx) {
      // Resume: the persisted session id is the tus upload URL.
      if (ctx.persistedSession?.sessionId) {
        try {
          return await head(ctx.persistedSession.sessionId, ctx.signal);
        } catch (err) {
          if (
            err instanceof AdapterHttpError &&
            (err.status === 404 || err.status === 410)
          ) {
            // Expired server-side: fall through and create anew.
          } else {
            throw err;
          }
        }
      }
      const extra =
        typeof endpoint.metadata === 'function'
          ? endpoint.metadata(ctx.file)
          : (endpoint.metadata ?? {});
      const metadata: Record<string, string> = {
        filename: ctx.file.name,
        filetype: ctx.file.type || 'application/octet-stream',
        uploadKey: ctx.uploadKey,
        ...(ctx.checksum && { checksum: ctx.checksum }),
        ...extra,
      };
      const response = await transport.request({
        url: creationUrl,
        method: 'POST',
        headers: await headers({
          'Upload-Length': String(ctx.file.size),
          'Upload-Metadata': Object.entries(metadata)
            .map(([key, value]) => `${key} ${tusMetadataValue(value)}`)
            .join(','),
        }),
        credentials: endpoint.credentials,
        signal: ctx.signal,
      });
      throwForStatus(response);
      const location = response.header('Location');
      if (!location) {
        throw new Error(
          'tus creation response has no Location header (check CORS Access-Control-Expose-Headers).',
        );
      }
      return { sessionId: absolute(location), offset: 0 };
    },
    async uploadChunk(ctx) {
      const response = await transport.request({
        url: ctx.sessionId,
        method: 'PATCH',
        headers: await headers({
          'Content-Type': 'application/offset+octet-stream',
          'Upload-Offset': String(ctx.offset),
          ...(ctx.chunkChecksum && {
            // tus checksum extension: base64 digest, not hex.
            'Upload-Checksum': `sha256 ${bufferToBase64(
              Uint8Array.from(
                ctx.chunkChecksum.match(/../g) ?? [],
                (hex) => parseInt(hex, 16),
              ).buffer as ArrayBuffer,
            )}`,
          }),
        }),
        credentials: endpoint.credentials,
        signal: ctx.signal,
        body: ctx.chunk,
        onUploadProgress: ctx.onChunkProgress,
      });
      throwForStatus(response);
      const offset = Number(response.header('Upload-Offset'));
      return {
        offset: Number.isFinite(offset)
          ? offset
          : ctx.offset + ctx.chunk.size,
      };
    },
    status: (ctx) => head(ctx.sessionId, ctx.signal),
    async complete(ctx) {
      if (!endpoint.completeUrl) {
        return {
          id: ctx.sessionId,
          url: ctx.sessionId,
          meta: { tusUploadUrl: ctx.sessionId },
        };
      }
      const response = await transport.request({
        url: fillUrlTemplate(endpoint.completeUrl, {
          uploadId: ctx.sessionId,
          sessionId: ctx.sessionId,
          uploadKey: ctx.uploadKey,
        }),
        method: endpoint.completeMethod ?? 'POST',
        headers: await headers({ 'Content-Type': 'application/json' }),
        credentials: endpoint.credentials,
        signal: ctx.signal,
        body: JSON.stringify({
          uploadKey: ctx.uploadKey,
          uploadUrl: ctx.sessionId,
          fileName: ctx.file.name,
          size: ctx.file.size,
          type: ctx.file.type,
          fieldName: ctx.fieldName,
          ...(ctx.checksum && { checksum: ctx.checksum }),
        }),
      });
      throwForStatus(response);
      return endpoint.mapCompleteResponse
        ? endpoint.mapCompleteResponse(response.body)
        : mapUploadResponse(response.body);
    },
    async abort(ctx) {
      const response = await transport.request({
        url: ctx.sessionId,
        method: 'DELETE',
        headers: await headers(),
        credentials: endpoint.credentials,
        signal: ctx.signal,
      });
      // Termination is an extension: 404/405/501 just mean the
      // partial upload is left to expire server-side.
      if (![404, 405, 410, 501].includes(response.status)) {
        throwForStatus(response);
      }
    },
  };
}

function toAdapter(
  source: ResumableUploadSource,
  transport: HttpTransport,
): ResumableUploadAdapter {
  if (isResumableUploadAdapter(source)) return source;
  return source.protocol === 'tus'
    ? createTusAdapter(source, transport)
    : createChunkedAdapter(source, transport);
}

/* ------------------------------------------------------------------ */
/* Controller                                                          */
/* ------------------------------------------------------------------ */

const PAUSED = Symbol('paused');
const PAUSED_CONFLICT = Symbol('offset-conflict');
const SESSION_GONE = Symbol('session-gone');

export function createResumableUpload(
  file: File,
  source: ResumableUploadSource,
  options: ResumableUploadOptions = {},
): ResumableUploadController {
  const merged: ResumableUploadOptions = { ...source, ...options };
  const fieldName = merged.fieldName ?? 'file';
  const uploadKey =
    typeof merged.uploadKey === 'function'
      ? merged.uploadKey(file)
      : (merged.uploadKey ??
        deriveResumableUploadKey(file, source, fieldName));
  const protocol: ResumableUploadProtocol =
    source.protocol === 'tus' ? 'tus' : 'chunked';
  const persist = merged.persist !== false;
  const storage: ResumableUploadStorage = persist
    ? (merged.storage ??
      createLocalStorageResumableUploadStorage(merged.storageKeyPrefix))
    : createMemoryResumableUploadStorage();
  const transport = new HttpTransport(merged);
  const adapter = toAdapter(source, transport);
  const checksumEnabled = Boolean(merged.checksum);
  const maxChunkRetries = merged.maxChunkRetries ?? 3;
  const retryDelayMs = merged.retryDelayMs ?? 500;
  const maxRetryDelayMs = merged.maxRetryDelayMs ?? 30_000;
  const sessionTtlMs = merged.sessionTtlMs ?? 7 * 24 * 60 * 60 * 1000;

  let status: ResumableUploadStatus = 'idle';
  let sessionId: string | undefined;
  let chunkSize = Math.max(1, merged.chunkSize ?? DEFAULT_RESUMABLE_CHUNK_SIZE);
  let received = new Set<number>();
  let confirmedBytes = 0;
  /** Server-confirmed contiguous offset; may sit mid-chunk. */
  let resumeOffset = 0;
  let checksum: string | undefined;
  let lastError: Error | undefined;
  let createdAt = Date.now();
  let expiresAt: number | undefined;

  let runPromise: Promise<ResumableUploadResult> | null = null;
  let paused = false;
  let cancelled = false;
  let detached = false;
  let abortCalled = false;
  let currentAbort: AbortController | null = null;
  let wakeWaiters: Array<() => void> = [];

  const totalChunks = () =>
    file.size === 0 ? 0 : Math.ceil(file.size / chunkSize);
  const chunkLength = (index: number) =>
    Math.min(chunkSize, file.size - index * chunkSize);
  const receivedBytes = () =>
    [...received].reduce((sum, index) => sum + chunkLength(index), 0);
  const nextChunkIndex = () => {
    for (let index = 0; index < totalChunks(); index += 1) {
      if (!received.has(index)) return index;
    }
    return totalChunks();
  };

  const progress = (inFlightLoaded?: number): ResumableUploadProgress => {
    const loaded = Math.min(
      file.size,
      Math.max(confirmedBytes, receivedBytes(), inFlightLoaded ?? 0),
    );
    return {
      loaded,
      total: file.size,
      percent:
        file.size === 0
          ? status === 'completed'
            ? 100
            : 0
          : Math.round((loaded / file.size) * 1000) / 10,
      chunkIndex: Math.min(nextChunkIndex(), Math.max(totalChunks() - 1, 0)),
      totalChunks: totalChunks(),
      uploadedChunks: received.size,
    };
  };

  const snapshot = (): ResumableUploadSnapshot => ({
    uploadKey,
    sessionId,
    fileName: file.name,
    size: file.size,
    type: file.type,
    status,
    progress: progress(),
    checksum,
    error: lastError,
  });

  const setStatus = (next: ResumableUploadStatus) => {
    if (status === next) return;
    status = next;
    merged.onStatusChange?.(next, snapshot());
  };

  const emitProgress = (inFlightLoaded?: number) => {
    merged.onProgress?.(progress(inFlightLoaded));
  };

  const persistSession = async () => {
    if (!sessionId) return;
    await storage.set({
      uploadKey,
      sessionId,
      protocol,
      fileName: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      fieldName,
      chunkSize,
      uploadedBytes: Math.max(confirmedBytes, receivedBytes()),
      uploadedChunks: [...received].sort((a, b) => a - b),
      checksum,
      createdAt,
      updatedAt: Date.now(),
      expiresAt,
    });
  };

  const applyServerState = (state: ResumableUploadServerState) => {
    const nextSessionId =
      state.sessionId ??
      (state.uploadId !== undefined ? String(state.uploadId) : undefined);
    if (nextSessionId) sessionId = nextSessionId;
    if (state.chunkSize && state.chunkSize > 0) {
      // Server-dictated chunk size only applies before any chunk
      // landed; afterwards the session's chunking is fixed.
      if (received.size === 0 && confirmedBytes === 0) {
        chunkSize = state.chunkSize;
      }
    }
    if (state.expiresAt !== undefined) {
      const parsed =
        typeof state.expiresAt === 'number'
          ? state.expiresAt
          : Date.parse(state.expiresAt);
      if (Number.isFinite(parsed)) expiresAt = parsed;
    }
    const chunks = state.uploadedChunks ?? state.receivedChunks;
    if (chunks) {
      received = new Set(
        chunks.filter((index) => index >= 0 && index < totalChunks()),
      );
      confirmedBytes = receivedBytes();
    }
    const offset = state.uploadedBytes ?? state.offset;
    if (offset !== undefined && Number.isFinite(offset)) {
      const clamped = Math.max(0, Math.min(offset, file.size));
      resumeOffset = clamped;
      if (!chunks) {
        // A contiguous offset implies every whole chunk below it
        // (and, authoritatively, no chunk above it).
        const wholeChunks =
          clamped === file.size && file.size > 0
            ? totalChunks()
            : Math.floor(clamped / chunkSize);
        received = new Set(
          Array.from({ length: wholeChunks }, (_, index) => index),
        );
      }
      confirmedBytes = Math.max(receivedBytes(), clamped);
    }
  };

  const wake = () => {
    const waiters = wakeWaiters;
    wakeWaiters = [];
    waiters.forEach((resolve) => resolve());
  };

  const waitWhilePaused = async () => {
    while (paused && !cancelled && !detached) {
      await new Promise<void>((resolve) => wakeWaiters.push(resolve));
    }
    if (cancelled) throw new ResumableUploadCancelledError();
    if (detached) {
      throw new ResumableUploadCancelledError(
        'Upload detached; session kept for resume',
      );
    }
  };

  const delay = async (ms: number) => {
    if (ms <= 0) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    await Promise.race([
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, ms);
      }),
      new Promise<void>((resolve) => wakeWaiters.push(resolve)),
    ]);
    if (timer) clearTimeout(timer);
  };

  /** Run one adapter call with a fresh abort signal wired to
   *  pause()/cancel(). Pause surfaces as the PAUSED sentinel so
   *  the run loop can wait and restart the phase cleanly. */
  const call = async <T>(
    fn: (signal: AbortSignal) => Promise<T>,
  ): Promise<T> => {
    if (cancelled) throw new ResumableUploadCancelledError();
    if (detached) {
      throw new ResumableUploadCancelledError(
        'Upload detached; session kept for resume',
      );
    }
    await waitWhilePaused();
    const controller = new AbortController();
    currentAbort = controller;
    try {
      return await fn(controller.signal);
    } catch (err) {
      if (cancelled) throw new ResumableUploadCancelledError();
      if (detached) {
        throw new ResumableUploadCancelledError(
          'Upload detached; session kept for resume',
        );
      }
      if (paused && controller.signal.aborted) throw PAUSED;
      throw err;
    } finally {
      if (currentAbort === controller) currentAbort = null;
    }
  };

  const isSessionGone = (err: unknown) =>
    err instanceof AdapterHttpError &&
    (err.status === 404 || err.status === 410);

  const isRetryable = (err: unknown) => {
    if (err instanceof AdapterHttpError) {
      return (
        err.status === 408 ||
        err.status === 425 ||
        err.status === 429 ||
        err.status >= 500
      );
    }
    // Network failures surface as TypeError from fetch / XHR.
    return err instanceof TypeError;
  };

  const loadPersisted = async (): Promise<ResumableUploadSession | null> => {
    const session = await storage.get(uploadKey);
    if (!session) return null;
    const stale =
      Date.now() - session.updatedAt > sessionTtlMs ||
      (session.expiresAt !== undefined && session.expiresAt < Date.now());
    // An explicit uploadKey may legitimately rename the file; a
    // derived key already encodes the name, so only size and
    // protocol are hard checks here.
    const mismatch =
      session.size !== file.size || session.protocol !== protocol;
    if (stale || mismatch) {
      await storage.remove(uploadKey);
      return null;
    }
    return session;
  };

  const run = async (): Promise<ResumableUploadResult> => {
    let restartedAfterGone = false;
    // Outer loop restarts the phase sequence after a pause or an
    // offset conflict; init/status are idempotent by contract.
    for (;;) {
      try {
        setStatus(sessionId ? 'uploading' : 'initializing');
        const persisted = sessionId ? null : await loadPersisted();
        if (persisted && !sessionId) {
          sessionId = persisted.sessionId;
          chunkSize = persisted.chunkSize || chunkSize;
          checksum = persisted.checksum ?? checksum;
          createdAt = persisted.createdAt;
          expiresAt = persisted.expiresAt;
          applyServerState({
            uploadedBytes: persisted.uploadedBytes,
            uploadedChunks: persisted.uploadedChunks,
          });
        }
        if (checksumEnabled && !checksum) {
          checksum = await computeFileChecksum(file);
        }

        if (!sessionId || persisted) {
          const initState = await call((signal) =>
            adapter.init({
              file,
              uploadKey,
              fieldName,
              chunkSize,
              totalChunks: totalChunks(),
              checksum,
              persistedSession: persisted,
              signal,
            }),
          );
          const state =
            typeof initState === 'string'
              ? { sessionId: initState }
              : initState;
          applyServerState(state);
          if (!sessionId) {
            throw new Error(
              'Resumable init did not return an uploadId/sessionId.',
            );
          }
          if (state.result !== undefined) {
            return finish(state.result);
          }
          await persistSession();
        }

        // Confirm the server offset before sending anything:
        // this is the resume point after interruption/reload.
        if (adapter.status) {
          const state = await call((signal) =>
            adapter.status!({
              file,
              uploadKey,
              sessionId: sessionId!,
              fieldName,
              checksum,
              signal,
            }),
          );
          applyServerState(state);
          if (state.result !== undefined) return finish(state.result);
          await persistSession();
        }
        emitProgress();

        setStatus('uploading');
        while (nextChunkIndex() < totalChunks()) {
          const index = nextChunkIndex();
          const chunkStart = index * chunkSize;
          // Resume mid-chunk when the server offset says part of
          // this chunk already landed (tus partial PATCH).
          const offset =
            resumeOffset > chunkStart &&
            resumeOffset < chunkStart + chunkSize
              ? resumeOffset
              : chunkStart;
          const chunk = file.slice(offset, chunkStart + chunkSize);
          const chunkChecksum = checksumEnabled
            ? bufferToHex(await sha256(chunk))
            : undefined;
          const baseLoaded = receivedBytes() + (offset - chunkStart);
          let attempt = 0;
          for (;;) {
            try {
              const state = await call((signal) =>
                adapter.uploadChunk({
                  file,
                  chunk,
                  uploadKey,
                  sessionId: sessionId!,
                  index,
                  offset,
                  totalChunks: totalChunks(),
                  totalSize: file.size,
                  chunkChecksum,
                  signal,
                  onChunkProgress: (loadedInChunk) =>
                    emitProgress(baseLoaded + loadedInChunk),
                }),
              );
              received.add(index);
              confirmedBytes = Math.max(confirmedBytes, receivedBytes());
              if (state) applyServerState(state);
              await persistSession();
              emitProgress();
              break;
            } catch (err) {
              if (err === PAUSED || cancelled) throw err;
              if (
                err instanceof AdapterHttpError &&
                err.status === 409
              ) {
                // Offset conflict: re-read status (outer loop)
                // and continue from the server's offset.
                throw PAUSED_CONFLICT;
              }
              if (isSessionGone(err) && !restartedAfterGone) {
                throw SESSION_GONE;
              }
              attempt += 1;
              if (!isRetryable(err) || attempt > maxChunkRetries) {
                throw err;
              }
              await delay(
                Math.min(
                  maxRetryDelayMs,
                  retryDelayMs * 2 ** (attempt - 1),
                ),
              );
              await waitWhilePaused();
            }
          }
        }

        setStatus('completing');
        const completed = adapter.complete
          ? await call((signal) =>
              adapter.complete!({
                file,
                uploadKey,
                sessionId: sessionId!,
                fieldName,
                checksum,
                signal,
              }),
            )
          : undefined;
        return finish(completed);
      } catch (err) {
        if (err === PAUSED) {
          setStatus('paused');
          await waitWhilePaused();
          continue;
        }
        if (err === PAUSED_CONFLICT) {
          continue;
        }
        if (err === SESSION_GONE) {
          restartedAfterGone = true;
          sessionId = undefined;
          received = new Set();
          confirmedBytes = 0;
          resumeOffset = 0;
          await storage.remove(uploadKey);
          continue;
        }
        if (isSessionGone(err) && !restartedAfterGone && sessionId) {
          // Status/init said the persisted session is gone:
          // start a fresh session once instead of failing.
          restartedAfterGone = true;
          sessionId = undefined;
          received = new Set();
          confirmedBytes = 0;
          resumeOffset = 0;
          await storage.remove(uploadKey);
          continue;
        }
        throw err;
      }
    }
  };

  const finish = async (
    result: FileUploadResult | string | void,
  ): Promise<ResumableUploadResult> => {
    confirmedBytes = file.size;
    for (let index = 0; index < totalChunks(); index += 1) {
      received.add(index);
    }
    await storage.remove(uploadKey);
    setStatus('completed');
    emitProgress();
    const mapped: FileUploadResult =
      typeof result === 'string'
        ? { path: result, id: result }
        : (result ?? {});
    return {
      ...mapped,
      id: mapped.id ?? sessionId,
      uploadKey,
      sessionId,
      checksum,
    };
  };

  const start = (): Promise<ResumableUploadResult> => {
    if (runPromise) return runPromise;
    if (cancelled) {
      return Promise.reject(new ResumableUploadCancelledError());
    }
    lastError = undefined;
    paused = false;
    detached = false;
    runPromise = run()
      .catch(async (err: unknown) => {
        const failure =
          err instanceof Error ? err : new Error(String(err));
        lastError = failure;
        if (detached && !cancelled) {
          setStatus('paused');
          await persistSession().catch(() => undefined);
        } else if (failure instanceof ResumableUploadCancelledError) {
          setStatus('cancelled');
        } else {
          setStatus('failed');
          await persistSession().catch(() => undefined);
        }
        throw failure;
      })
      .finally(() => {
        runPromise = null;
      });
    return runPromise;
  };

  const controller: ResumableUploadController = {
    uploadKey,
    get sessionId() {
      return sessionId;
    },
    get status() {
      return status;
    },
    get progress() {
      return progress();
    },
    snapshot,
    start,
    pause() {
      if (status === 'completed' || status === 'cancelled') return;
      paused = true;
      currentAbort?.abort();
      if (runPromise) setStatus('paused');
    },
    resume() {
      if (paused) {
        paused = false;
        wake();
        if (runPromise) {
          setStatus('uploading');
          return runPromise;
        }
      }
      return start();
    },
    retry() {
      if (runPromise && !paused) return runPromise;
      return controller.resume();
    },
    detach() {
      if (status === 'completed' || status === 'cancelled') return;
      detached = true;
      paused = false;
      currentAbort?.abort();
      wake();
      setStatus('paused');
    },
    async cancel() {
      if (status === 'completed' || status === 'cancelled') return;
      cancelled = true;
      detached = false;
      paused = false;
      currentAbort?.abort();
      wake();
      setStatus('cancelled');
      const pending = runPromise;
      if (sessionId && adapter.abort && !abortCalled) {
        abortCalled = true;
        try {
          await adapter.abort({
            file,
            uploadKey,
            sessionId,
            fieldName,
            checksum,
            signal: new AbortController().signal,
          });
        } catch {
          /* best effort: local session is cleared regardless */
        }
      }
      await Promise.resolve(storage.remove(uploadKey)).catch(() => undefined);
      // Let the run loop observe cancellation and reject start().
      await pending?.catch(() => undefined);
    },
  };
  return controller;
}

/** One-shot convenience: create a controller and start it. */
export function uploadFileResumable(
  file: File,
  source: ResumableUploadSource,
  options: ResumableUploadOptions = {},
): Promise<ResumableUploadResult> {
  return createResumableUpload(file, source, options).start();
}

/**
 * Adapt a resumable source to the existing FileUploadHandler
 * contract, so it can be passed as `upload`/`onUpload` anywhere
 * a handler is accepted. When the caller's signal aborts (the
 * file was removed mid-upload) the controller detaches and its
 * persisted session stays resumable by a new upload, unless
 * `onSignalAbort: 'cancel'` is set. `onController` receives the
 * controller for pause/resume/cancel/retry UI.
 */
export function createResumableUploadHandler(
  source: ResumableUploadSource,
  options: ResumableUploadOptions & {
    onSignalAbort?: 'detach' | 'cancel';
    onController?: (
      controller: ResumableUploadController,
      ctx: FileUploadContext,
    ) => void;
  } = {},
): FileUploadHandler {
  const { onSignalAbort = 'detach', onController, ...rest } = options;
  return (ctx) => {
    const controller = createResumableUpload(ctx.file, source, {
      ...rest,
      fieldName: rest.fieldName ?? ctx.fieldName,
      onProgress: (progress) => {
        ctx.onProgress(progress.loaded, Math.max(progress.total, 1));
        rest.onProgress?.(progress);
      },
    });
    onController?.(controller, ctx);
    const onAbort = () => {
      if (onSignalAbort === 'cancel') void controller.cancel();
      else controller.detach();
    };
    if (ctx.signal.aborted) onAbort();
    else ctx.signal.addEventListener('abort', onAbort, { once: true });
    return controller.start().finally(() => {
      ctx.signal.removeEventListener('abort', onAbort);
    });
  };
}
