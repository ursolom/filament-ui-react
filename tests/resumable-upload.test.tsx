/**
 * Resumable chunked FileUpload transport: chunked endpoints, tus,
 * custom adapter contract, persistence/resume, pause/resume/
 * cancel/retry, checksum, XHR chunk progress, hooks, component.
 */
import { StrictMode } from 'react';
import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileUpload } from '../src/components/forms/FileUpload';
import {
  ResumableUploadCancelledError,
  computeFileChecksum,
  createLocalStorageResumableUploadStorage,
  createResumableUpload,
  createResumableUploadHandler,
  listPersistedResumableUploads,
  resolveResumableUpload,
  type ResumableChunkedEndpoint,
} from '../src/components/forms/resumable-upload';
import { useResumableUpload, useUpload } from '../src/hooks';

interface RecordedCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
}

const endpoint: ResumableChunkedEndpoint = {
  initUrl: '/api/uploads/init',
  chunkUrl: '/api/uploads/{uploadId}/chunks/{index}',
  statusUrl: '/api/uploads/{uploadId}',
  completeUrl: '/api/uploads/{uploadId}/complete',
  abortUrl: '/api/uploads/{uploadId}',
};

const makeFile = (content = '0123456789', name = 'a.txt') =>
  new File([content], name, {
    type: 'text/plain',
    lastModified: 1700000000000,
  });

/** Stateful chunked server: init/status/chunk/complete/abort. */
function chunkedServer(options: { failChunkIndex?: () => number | null } = {}) {
  const calls: RecordedCall[] = [];
  const received = new Set<number>();
  const chunkSize = 3;
  const fetchMock = vi.fn(
    async (url: string, init: RequestInit = {}): Promise<Response> => {
      const method = init.method ?? 'GET';
      calls.push({
        url,
        method,
        headers: (init.headers ?? {}) as Record<string, string>,
        body: init.body,
      });
      if (url.endsWith('/init')) {
        return Response.json({ uploadId: 'up-1', uploadedBytes: received.size * chunkSize });
      }
      const chunkMatch = url.match(/\/chunks\/(\d+)$/);
      if (chunkMatch && method === 'PUT') {
        const index = Number(chunkMatch[1]);
        if (options.failChunkIndex?.() === index) {
          return Response.json({ message: 'boom' }, { status: 500 });
        }
        received.add(index);
        return Response.json({ uploadedChunks: [...received] });
      }
      if (url.endsWith('/complete')) {
        return Response.json({ id: 9, path: 'docs/a.txt', url: '/files/a.txt' });
      }
      if (method === 'DELETE') return new Response(null, { status: 204 });
      if (method === 'GET') {
        return Response.json({ uploadedChunks: [...received] });
      }
      return Response.json({ message: 'not found' }, { status: 404 });
    },
  );
  return { calls, received, fetchMock: fetchMock as unknown as typeof fetch };
}

const chunkIndexes = (calls: RecordedCall[]) =>
  calls
    .filter((call) => /\/chunks\/\d+$/.test(call.url))
    .map((call) => Number(call.url.match(/(\d+)$/)![1]));

describe('resumable chunked endpoints', () => {
  it('uploads in chunks with progress + checksum, clears the session', async () => {
    const server = chunkedServer();
    const file = makeFile();
    const percents: number[] = [];
    const controller = createResumableUpload(file, endpoint, {
      chunkSize: 3,
      checksum: true,
      fetch: server.fetchMock,
      fieldName: 'doc',
      onProgress: (progress) => percents.push(progress.percent),
    });
    const result = await controller.start();

    expect(result).toMatchObject({
      id: 9,
      path: 'docs/a.txt',
      url: '/files/a.txt',
      sessionId: 'up-1',
    });
    expect(result.uploadKey).toBe(controller.uploadKey);
    expect(result.checksum).toBe(await computeFileChecksum(file));
    expect(chunkIndexes(server.calls)).toEqual([0, 1, 2, 3]);

    const init = server.calls.find((call) => call.url.endsWith('/init'))!;
    const initBody = JSON.parse(init.body as string) as Record<string, unknown>;
    expect(initBody).toMatchObject({
      fileName: 'a.txt',
      size: 10,
      chunkSize: 3,
      totalChunks: 4,
      fieldName: 'doc',
      checksum: result.checksum,
    });
    const firstChunk = server.calls.find((call) => call.url.endsWith('/chunks/0'))!;
    expect(firstChunk.headers['X-Chunk-Offset']).toBe('0');
    expect(firstChunk.headers['X-Chunk-Sha256']).toMatch(/^[0-9a-f]{64}$/);
    expect(await (firstChunk.body as Blob).text()).toBe('012');

    const complete = server.calls.find((call) => call.url.endsWith('/complete'))!;
    expect(JSON.parse(complete.body as string)).toMatchObject({
      uploadId: 'up-1',
      checksum: result.checksum,
    });
    expect(percents).toContain(30);
    expect(percents.at(-1)).toBe(100);
    expect(controller.status).toBe('completed');
    expect(await listPersistedResumableUploads()).toEqual([]);
  });

  it('retries a failed chunk with backoff', async () => {
    let failuresLeft = 1;
    const server = chunkedServer({
      failChunkIndex: () => (failuresLeft-- > 0 ? 0 : null),
    });
    const result = await createResumableUpload(makeFile(), endpoint, {
      chunkSize: 3,
      fetch: server.fetchMock,
      retryDelayMs: 1,
    }).start();
    expect(result.path).toBe('docs/a.txt');
    expect(chunkIndexes(server.calls).filter((i) => i === 0)).toHaveLength(2);
  });

  it('keeps the session on failure and retry() resumes from the offset', async () => {
    let failing: number | null = 1;
    const server = chunkedServer({ failChunkIndex: () => failing });
    const controller = createResumableUpload(makeFile(), endpoint, {
      chunkSize: 3,
      fetch: server.fetchMock,
      maxChunkRetries: 0,
    });
    await expect(controller.start()).rejects.toThrow('boom');
    expect(controller.status).toBe('failed');
    const persisted = await listPersistedResumableUploads();
    expect(persisted).toHaveLength(1);
    expect(persisted[0]).toMatchObject({
      sessionId: 'up-1',
      uploadedBytes: 3,
      fileName: 'a.txt',
    });

    failing = null;
    server.calls.length = 0;
    const result = await controller.retry();
    expect(result.path).toBe('docs/a.txt');
    // Chunk 0 was already on the server: only the rest is sent.
    expect(chunkIndexes(server.calls)).toEqual([1, 2, 3]);
  });

  it('resumes after reload: a new controller re-selecting the same file', async () => {
    let failing: number | null = 2;
    const server = chunkedServer({ failChunkIndex: () => failing });
    const file = makeFile();
    await expect(
      createResumableUpload(file, endpoint, {
        chunkSize: 3,
        fetch: server.fetchMock,
        maxChunkRetries: 0,
        fieldName: 'doc',
      }).start(),
    ).rejects.toThrow('boom');

    // Simulate reload: brand-new controller, same file + storage.
    failing = null;
    server.calls.length = 0;
    const result = await createResumableUpload(file, endpoint, {
      chunkSize: 3,
      fetch: server.fetchMock,
      fieldName: 'doc',
    }).start();
    expect(result.path).toBe('docs/a.txt');
    expect(chunkIndexes(server.calls)).toEqual([2, 3]);
    const init = server.calls.find((call) => call.url.endsWith('/init'))!;
    expect(JSON.parse(init.body as string)).toMatchObject({
      sessionId: 'up-1',
    });
  });

  it('sends only missing chunks when status reports out-of-order chunks', async () => {
    const server = chunkedServer();
    server.received.add(0);
    server.received.add(2);
    await createLocalStorageResumableUploadStorage().set({
      uploadKey: 'key-1',
      sessionId: 'up-1',
      protocol: 'chunked',
      fileName: 'a.txt',
      size: 10,
      type: 'text/plain',
      lastModified: 1700000000000,
      chunkSize: 3,
      uploadedBytes: 6,
      uploadedChunks: [0, 2],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    await createResumableUpload(makeFile(), endpoint, {
      chunkSize: 3,
      fetch: server.fetchMock,
      uploadKey: 'key-1',
    }).start();
    expect(chunkIndexes(server.calls)).toEqual([1, 3]);
  });

  it('pause aborts the in-flight chunk; resume continues', async () => {
    const server = chunkedServer();
    let hangChunk = true;
    const fetchMock = vi.fn(
      async (url: string, init: RequestInit = {}): Promise<Response> => {
        if (hangChunk && /\/chunks\/0$/.test(url)) {
          hangChunk = false;
          return new Promise<Response>((_resolve, reject) => {
            init.signal?.addEventListener('abort', () =>
              reject(new DOMException('aborted', 'AbortError')),
            );
          });
        }
        return server.fetchMock(url, init);
      },
    ) as unknown as typeof fetch;
    const controller = createResumableUpload(makeFile(), endpoint, {
      chunkSize: 3,
      fetch: fetchMock,
    });
    const promise = controller.start();
    await waitFor(() => expect(controller.status).toBe('uploading'));
    controller.pause();
    await waitFor(() => expect(controller.status).toBe('paused'));
    const result = await controller.resume();
    await expect(promise).resolves.toMatchObject({ path: 'docs/a.txt' });
    expect(result.path).toBe('docs/a.txt');
    expect(chunkIndexes(server.calls)).toEqual([0, 1, 2, 3]);
  });

  it('cancel aborts server-side and clears the persisted session', async () => {
    const server = chunkedServer();
    const fetchMock = vi.fn(
      async (url: string, init: RequestInit = {}): Promise<Response> => {
        if (/\/chunks\/1$/.test(url)) {
          return new Promise<Response>((_resolve, reject) => {
            init.signal?.addEventListener('abort', () =>
              reject(new DOMException('aborted', 'AbortError')),
            );
          });
        }
        return server.fetchMock(url, init);
      },
    ) as unknown as typeof fetch;
    const controller = createResumableUpload(makeFile(), endpoint, {
      chunkSize: 3,
      fetch: fetchMock,
    });
    const promise = controller.start();
    const rejection = expect(promise).rejects.toBeInstanceOf(
      ResumableUploadCancelledError,
    );
    await waitFor(() =>
      expect(server.calls.some((c) => c.url.endsWith('/chunks/0'))).toBe(true),
    );
    await controller.cancel();
    await rejection;
    expect(controller.status).toBe('cancelled');
    expect(
      server.calls.some(
        (call) => call.method === 'DELETE' && call.url === '/api/uploads/up-1',
      ),
    ).toBe(true);
    expect(await listPersistedResumableUploads()).toEqual([]);
  });

  it('derives endpoints from a plain { url } endpoint when resumable=true', () => {
    const resolved = resolveResumableUpload(
      { url: '/api/uploads/', headers: { Authorization: 'Bearer x' } },
      true,
    );
    expect(resolved?.source).toMatchObject({
      protocol: 'chunked',
      url: '/api/uploads',
    });
    expect(resolveResumableUpload(endpoint, false)).toBeNull();
    expect(resolveResumableUpload({ url: '/api/uploads' }, undefined)).toBeNull();
    expect(resolveResumableUpload(endpoint, undefined)?.source).toBe(endpoint);
  });
});

describe('tus protocol', () => {
  it('creates, PATCHes chunks with checksum, returns the upload URL', async () => {
    const calls: RecordedCall[] = [];
    let offset = 0;
    const fetchMock = vi.fn(
      async (url: string, init: RequestInit = {}): Promise<Response> => {
        const method = init.method ?? 'GET';
        calls.push({
          url,
          method,
          headers: (init.headers ?? {}) as Record<string, string>,
          body: init.body,
        });
        if (method === 'POST') {
          return new Response(null, {
            status: 201,
            headers: { Location: 'https://tus.example/files/abc' },
          });
        }
        if (method === 'HEAD') {
          return new Response(null, {
            status: 200,
            headers: { 'Upload-Offset': String(offset) },
          });
        }
        if (method === 'PATCH') {
          offset += (init.body as Blob).size;
          return new Response(null, {
            status: 204,
            headers: { 'Upload-Offset': String(offset) },
          });
        }
        return new Response(null, { status: 404 });
      },
    ) as unknown as typeof fetch;

    const result = await createResumableUpload(
      makeFile(),
      { protocol: 'tus', endpoint: 'https://tus.example/files' },
      { chunkSize: 4, checksum: true, fetch: fetchMock },
    ).start();

    expect(result).toMatchObject({
      id: 'https://tus.example/files/abc',
      url: 'https://tus.example/files/abc',
      sessionId: 'https://tus.example/files/abc',
    });
    const creation = calls.find((call) => call.method === 'POST')!;
    expect(creation.headers['Tus-Resumable']).toBe('1.0.0');
    expect(creation.headers['Upload-Length']).toBe('10');
    expect(creation.headers['Upload-Metadata']).toContain('filename ');
    const patches = calls.filter((call) => call.method === 'PATCH');
    expect(patches.map((call) => call.headers['Upload-Offset'])).toEqual([
      '0',
      '4',
      '8',
    ]);
    expect(patches[0].headers['Content-Type']).toBe(
      'application/offset+octet-stream',
    );
    expect(patches[0].headers['Upload-Checksum']).toMatch(
      /^sha256 [A-Za-z0-9+/]+={0,2}$/,
    );
  });

  it('resumes a persisted tus upload via HEAD and DELETEs on cancel', async () => {
    await createLocalStorageResumableUploadStorage().set({
      uploadKey: 'tus-key',
      sessionId: 'https://tus.example/files/abc',
      protocol: 'tus',
      fileName: 'a.txt',
      size: 10,
      type: 'text/plain',
      lastModified: 1700000000000,
      chunkSize: 3,
      uploadedBytes: 3,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    const calls: RecordedCall[] = [];
    let offset = 3;
    const fetchMock = vi.fn(
      async (url: string, init: RequestInit = {}): Promise<Response> => {
        const method = init.method ?? 'GET';
        calls.push({
          url,
          method,
          headers: (init.headers ?? {}) as Record<string, string>,
          body: init.body,
        });
        if (method === 'HEAD') {
          return new Response(null, {
            status: 200,
            headers: { 'Upload-Offset': String(offset) },
          });
        }
        if (method === 'PATCH') {
          offset += (init.body as Blob).size;
          return new Response(null, {
            status: 204,
            headers: { 'Upload-Offset': String(offset) },
          });
        }
        if (method === 'DELETE') return new Response(null, { status: 204 });
        return new Response(null, { status: 404 });
      },
    ) as unknown as typeof fetch;

    await createResumableUpload(
      makeFile(),
      { protocol: 'tus', endpoint: 'https://tus.example/files' },
      { chunkSize: 3, fetch: fetchMock, uploadKey: 'tus-key' },
    ).start();
    expect(calls.some((call) => call.method === 'POST')).toBe(false);
    expect(
      calls
        .filter((call) => call.method === 'PATCH')
        .map((call) => call.headers['Upload-Offset']),
    ).toEqual(['3', '6', '9']);
  });
});

describe('custom adapter contract + handler + checksum', () => {
  it('drives init/chunk/status/complete and abort on cancel', async () => {
    const adapter = {
      init: vi.fn(async () => ({ sessionId: 's-1' })),
      status: vi.fn(async () => ({ uploadedBytes: 0 })),
      uploadChunk: vi.fn(async () => ({})),
      complete: vi.fn(async () => ({ id: 'f-1', path: 'x/a.txt' })),
      abort: vi.fn(async () => {}),
    };
    const result = await createResumableUpload(makeFile(), adapter, {
      chunkSize: 5,
    }).start();
    expect(result.path).toBe('x/a.txt');
    expect(adapter.init).toHaveBeenCalledTimes(1);
    expect(adapter.status).toHaveBeenCalledTimes(1);
    expect(adapter.uploadChunk).toHaveBeenCalledTimes(2);
    expect(adapter.complete).toHaveBeenCalledTimes(1);
    const chunkCtx = (
      adapter.uploadChunk.mock.calls as unknown as Array<
        [{ index: number; offset: number; chunk: Blob }]
      >
    )[0][0];
    expect(chunkCtx.index).toBe(0);
    expect(await chunkCtx.chunk.text()).toBe('01234');

    const hanging = {
      ...adapter,
      uploadChunk: vi.fn(
        (ctx: { signal: AbortSignal }) =>
          new Promise<never>((_resolve, reject) => {
            ctx.signal.addEventListener('abort', () =>
              reject(new DOMException('aborted', 'AbortError')),
            );
          }),
      ),
      abort: vi.fn(async () => {}),
    };
    const controller = createResumableUpload(makeFile(), hanging, {
      chunkSize: 5,
    });
    const promise = controller.start();
    const rejection = expect(promise).rejects.toBeInstanceOf(
      ResumableUploadCancelledError,
    );
    await waitFor(() => expect(hanging.uploadChunk).toHaveBeenCalled());
    await controller.cancel();
    await rejection;
    expect(hanging.abort).toHaveBeenCalledTimes(1);
  });

  it('createResumableUploadHandler fits the FileUploadHandler contract', async () => {
    const server = chunkedServer();
    const onProgress = vi.fn();
    const handler = createResumableUploadHandler(endpoint, {
      chunkSize: 3,
      fetch: server.fetchMock,
    });
    const result = await handler({
      file: makeFile(),
      fieldName: 'doc',
      onProgress,
      signal: new AbortController().signal,
    });
    expect(result).toMatchObject({ path: 'docs/a.txt' });
    expect(onProgress).toHaveBeenLastCalledWith(10, 10);
  });

  it('computeFileChecksum is SHA-256 hex', async () => {
    await expect(computeFileChecksum(new File(['abc'], 'a.txt'))).resolves.toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});

describe('XHR chunk transport', () => {
  it('reports in-flight chunk progress over XHR, fetch for control calls', async () => {
    const server = chunkedServer();
    vi.stubGlobal('fetch', server.fetchMock);
    const xhrUrls: string[] = [];
    class FakeXHR {
      upload: { onprogress?: (e: unknown) => void } = {};
      status = 200;
      responseText = '{}';
      onload?: () => void;
      onerror?: () => void;
      onabort?: () => void;
      headers: Record<string, string> = {};
      url = '';
      open(_method: string, url: string) {
        this.url = url;
        xhrUrls.push(url);
      }
      setRequestHeader(key: string, value: string) {
        this.headers[key] = value;
      }
      getResponseHeader() {
        return null;
      }
      abort() {
        this.onabort?.();
      }
      send(body: Blob) {
        const index = Number(this.url.match(/(\d+)$/)![1]);
        server.received.add(index);
        this.responseText = JSON.stringify({
          uploadedChunks: [...server.received],
        });
        this.upload.onprogress?.({
          lengthComputable: true,
          loaded: Math.ceil(body.size / 2),
          total: body.size,
        });
        this.onload?.();
      }
    }
    vi.stubGlobal('XMLHttpRequest', FakeXHR);
    const loadedValues: number[] = [];
    try {
      const result = await createResumableUpload(makeFile(), endpoint, {
        chunkSize: 5,
        onProgress: (progress) => loadedValues.push(progress.loaded),
      }).start();
      expect(result.path).toBe('docs/a.txt');
      expect(xhrUrls).toEqual([
        '/api/uploads/up-1/chunks/0',
        '/api/uploads/up-1/chunks/1',
      ]);
      // In-flight progress from XHR (half of the first 5-byte chunk).
      expect(loadedValues).toContain(3);
      expect(loadedValues.at(-1)).toBe(10);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('hooks + component integration', () => {
  it('useResumableUpload tracks entries and persisted sessions', async () => {
    const server = chunkedServer();
    const { result } = renderHook(() =>
      useResumableUpload({
        endpoint,
        chunkSize: 3,
        fetch: server.fetchMock,
        fieldName: 'doc',
      }),
    );
    let uploaded: Awaited<ReturnType<typeof result.current.upload>>;
    await act(async () => {
      uploaded = await result.current.upload(makeFile());
    });
    expect(uploaded!.path).toBe('docs/a.txt');
    expect(result.current.uploads).toHaveLength(1);
    expect(result.current.uploads[0].snapshot.status).toBe('completed');
    expect(result.current.uploads[0].snapshot.progress.percent).toBe(100);
    expect(result.current.uploading).toBe(false);
    expect(result.current.uploadProps.upload).toBe(endpoint);
    await waitFor(() =>
      expect(result.current.persistedSessions).toEqual([]),
    );
  });

  it('useUpload imperative upload goes resumable and keeps controls', async () => {
    const server = chunkedServer();
    const { result } = renderHook(() =>
      useUpload({
        multiple: true,
        upload: endpoint,
        resumable: { chunkSize: 3, fetch: server.fetchMock },
      }),
    );
    let stored: Awaited<ReturnType<typeof result.current.uploadFile>>;
    await act(async () => {
      stored = await result.current.uploadFile(makeFile());
    });
    expect(stored!.path).toBe('docs/a.txt');
    expect(stored!.uploadKey).toBeTruthy();
    expect(stored!.sessionId).toBe('up-1');
    expect(result.current.paths).toEqual(['docs/a.txt']);
    expect(result.current.uploadProps.resumable).toMatchObject({
      chunkSize: 3,
    });
    expect(typeof result.current.pauseUpload).toBe('function');
    expect(typeof result.current.resumeUpload).toBe('function');
    expect(typeof result.current.cancelUpload).toBe('function');
  });

  it('FileUpload shows interrupted sessions and can discard them', async () => {
    await createLocalStorageResumableUploadStorage().set({
      uploadKey: 'doc-key',
      sessionId: 'up-1',
      protocol: 'chunked',
      fileName: 'report.pdf',
      size: 100,
      type: 'application/pdf',
      lastModified: 1700000000000,
      fieldName: 'doc',
      chunkSize: 10,
      uploadedBytes: 40,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    render(
      <FileUpload
        name="doc"
        label="Document"
        upload={endpoint}
        resumable={{ chunkSize: 3 }}
      />,
    );
    expect(
      await screen.findByText(/Interrupted upload: report\.pdf \(40%\)/),
    ).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Discard' }));
    await waitFor(() =>
      expect(screen.queryByText(/Interrupted upload/)).toBeNull(),
    );
    expect(await listPersistedResumableUploads()).toEqual([]);
  });

  it('FileUpload survives a StrictMode remount (pond destroy detaches the input)', async () => {
    // Regression: FilePond.create replaces the input and
    // destroy() removes it, so StrictMode's mount → cleanup →
    // mount re-ran create() on a parentless input and crashed
    // the whole page (insertBefore on null) in Next dev.
    const { container } = render(
      <StrictMode>
        <FileUpload name="doc" label="Document" upload={endpoint} />
      </StrictMode>,
    );
    await waitFor(() =>
      expect(container.querySelector('.filepond--root')).toBeTruthy(),
    );
    expect(container.querySelector('input[type="file"]')).toBeTruthy();
  });
});
