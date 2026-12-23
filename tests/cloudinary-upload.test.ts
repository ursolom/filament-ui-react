/**
 * Cloudinary signed-upload adapter: signing contract, single-shot
 * and chunked transport, retry/re-sign, resumable controller
 * integration, and the secret-leak guard. Every request is a
 * mock — no real Cloudinary or signing endpoint is called.
 */
import { describe, expect, it, vi } from 'vitest';
import { AdapterHttpError } from '../src/adapters';
import {
  createCloudinaryResumableAdapter,
  createCloudinaryUploadAdapter,
  inferCloudinaryResourceType,
  mapCloudinaryUploadResponse,
} from '../src/components/forms/cloudinary-upload';
import {
  createMemoryResumableUploadStorage,
  createResumableUpload,
} from '../src/components/forms/resumable-upload';

const SIGNATURE = 'a'.repeat(64);

interface RecordedCall {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: unknown;
}

function signedBody(overrides: Record<string, unknown> = {}) {
  return {
    cloudName: 'demo-cloud',
    apiKey: '123456789012345',
    timestamp: 1700000000,
    signature: SIGNATURE,
    resourceType: 'image',
    uploadUrl: 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
    params: {
      allowed_formats: 'png,jpg,jpeg,gif,webp,avif',
      folder: 'filament-ui-react-demo/team_1/products',
      overwrite: 'true',
      public_id: 'upload_0123456789abcdef',
      tags: 'products',
      timestamp: '1700000000',
      type: 'upload',
      unique_filename: 'false',
      use_filename: 'false',
    },
    ...overrides,
  };
}

function assetBody(overrides: Record<string, unknown> = {}) {
  return {
    asset_id: 'asset-1',
    public_id: 'filament-ui-react-demo/team_1/products/upload_0123456789abcdef',
    version: 1700000001,
    format: 'png',
    resource_type: 'image',
    type: 'upload',
    bytes: 4,
    original_filename: 'photo',
    secure_url:
      'https://res.cloudinary.com/demo-cloud/image/upload/v1700000001/filament-ui-react-demo/team_1/products/upload_0123456789abcdef.png',
    ...overrides,
  };
}

/** Mock signer + Cloudinary. `onUpload` can fail specific calls. */
function mockCloudinary(options: {
  sign?: () => Response;
  onUpload?: (call: RecordedCall, uploadIndex: number) => Response | null;
} = {}) {
  const calls: RecordedCall[] = [];
  let uploads = 0;
  const fetchMock = vi.fn(
    async (url: string, init: RequestInit = {}): Promise<Response> => {
      const call: RecordedCall = {
        url,
        method: init.method ?? 'GET',
        headers: (init.headers ?? {}) as Record<string, string>,
        body: init.body,
      };
      calls.push(call);
      if (url === '/api/uploads/cloudinary/sign') {
        return options.sign?.() ?? Response.json(signedBody());
      }
      if (url.startsWith('https://api.cloudinary.com/')) {
        const index = uploads;
        uploads += 1;
        const custom = options.onUpload?.(call, index);
        if (custom) return custom;
        const range = call.headers['Content-Range'];
        if (range) {
          const [, end, total] = /bytes \d+-(\d+)\/(\d+)/.exec(range) ?? [];
          if (Number(end) + 1 < Number(total)) {
            return Response.json({ done: false });
          }
          return Response.json({ ...assetBody(), done: true });
        }
        return Response.json(assetBody());
      }
      return Response.json({ error: 'not found' }, { status: 404 });
    },
  );
  return { calls, fetchMock: fetchMock as unknown as typeof fetch };
}

const ctx = (file: File) => ({
  file,
  fieldName: 'image',
  onProgress: vi.fn(),
  signal: new AbortController().signal,
});

describe('cloudinary signed upload adapter', () => {
  it('infers resource types and maps the asset response', () => {
    expect(inferCloudinaryResourceType('image/png')).toBe('image');
    expect(inferCloudinaryResourceType('video/mp4')).toBe('video');
    expect(inferCloudinaryResourceType('audio/mpeg')).toBe('video');
    expect(inferCloudinaryResourceType('application/pdf')).toBe('raw');
    const mapped = mapCloudinaryUploadResponse(assetBody());
    expect(mapped.id).toBe(mapped.path);
    expect(mapped.url).toContain('res.cloudinary.com');
    expect(mapped.meta?.provider).toBe('cloudinary');
    expect(mapped.meta?.publicId).toBe(mapped.path);
  });

  it('signs, then posts exactly the signed params plus file/api_key/signature', async () => {
    const { calls, fetchMock } = mockCloudinary();
    const upload = createCloudinaryUploadAdapter({
      fetch: fetchMock,
      folder: 'products',
      tags: ['products'],
    });
    const file = new File(['png!'], 'photo.png', { type: 'image/png' });
    const result = await upload(ctx(file));

    expect(calls).toHaveLength(2);
    const signBody = JSON.parse(calls[0].body as string);
    expect(signBody).toMatchObject({
      fileName: 'photo.png',
      size: 4,
      mimeType: 'image/png',
      fieldName: 'image',
      resourceType: 'image',
      folder: 'products',
      tags: ['products'],
    });
    expect(signBody.uploadId).toBeTruthy();

    expect(calls[1].url).toBe(
      'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
    );
    const form = calls[1].body as FormData;
    expect([...form.keys()].sort()).toEqual(
      [
        'allowed_formats',
        'api_key',
        'file',
        'folder',
        'overwrite',
        'public_id',
        'signature',
        'tags',
        'timestamp',
        'type',
        'unique_filename',
        'use_filename',
      ].sort(),
    );
    expect(form.get('api_key')).toBe('123456789012345');
    expect(form.get('signature')).toBe(SIGNATURE);
    expect(form.get('folder')).toBe('filament-ui-react-demo/team_1/products');
    expect((form.get('file') as File).name).toBe('photo.png');
    expect(result.path).toContain('upload_0123456789abcdef');
    expect(result.url).toContain('res.cloudinary.com');
    expect(result.type).toBe('image/png');
  });

  it('accepts a flat signing response without params', async () => {
    const { calls, fetchMock } = mockCloudinary({
      sign: () =>
        Response.json({
          cloud_name: 'demo-cloud',
          api_key: '123456789012345',
          timestamp: 1700000000,
          signature: 'b'.repeat(40),
          folder: 'team_1',
          public_id: 'upload_flat',
          type: 'upload',
        }),
    });
    const upload = createCloudinaryUploadAdapter({ fetch: fetchMock });
    await upload(ctx(new File(['x'], 'a.png', { type: 'image/png' })));
    // No uploadUrl in the response: derived from cloud + resource.
    expect(calls[1].url).toBe(
      'https://api.cloudinary.com/v1_1/demo-cloud/image/upload',
    );
    const form = calls[1].body as FormData;
    expect(form.get('public_id')).toBe('upload_flat');
    expect(form.get('timestamp')).toBe('1700000000');
  });

  it('refuses a signing response that leaks the API secret', async () => {
    const { calls, fetchMock } = mockCloudinary({
      sign: () => Response.json({ ...signedBody(), api_secret: 'nope' }),
    });
    const upload = createCloudinaryUploadAdapter({ fetch: fetchMock });
    await expect(
      upload(ctx(new File(['x'], 'a.png', { type: 'image/png' }))),
    ).rejects.toThrow(/secret must never reach the browser/);
    expect(calls).toHaveLength(1); // file never sent
  });

  it('refuses an uploadUrl outside Cloudinary', async () => {
    const { calls, fetchMock } = mockCloudinary({
      sign: () =>
        Response.json(signedBody({ uploadUrl: 'https://evil.example.com/up' })),
    });
    const upload = createCloudinaryUploadAdapter({ fetch: fetchMock });
    await expect(
      upload(ctx(new File(['x'], 'a.png', { type: 'image/png' }))),
    ).rejects.toThrow(/outside Cloudinary/);
    expect(calls).toHaveLength(1);
  });

  it('propagates signing endpoint errors (e.g. unconfigured 503)', async () => {
    const { fetchMock } = mockCloudinary({
      sign: () =>
        Response.json(
          { error: 'cloudinary uploads are not configured' },
          { status: 503 },
        ),
    });
    const upload = createCloudinaryUploadAdapter({ fetch: fetchMock });
    const err = await upload(
      ctx(new File(['x'], 'a.png', { type: 'image/png' })),
    ).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AdapterHttpError);
    expect((err as AdapterHttpError).status).toBe(503);
  });

  it('uploads large files in sequential chunks with one upload id and retries a chunk', async () => {
    let failedOnce = false;
    const { calls, fetchMock } = mockCloudinary({
      sign: () =>
        Response.json(
          signedBody({
            resourceType: 'video',
            uploadUrl:
              'https://api.cloudinary.com/v1_1/demo-cloud/video/upload',
          }),
        ),
      onUpload: (call) => {
        if (
          call.headers['Content-Range'] === 'bytes 6000000-11999999/13000000' &&
          !failedOnce
        ) {
          failedOnce = true;
          return Response.json(
            { error: { message: 'temporary' } },
            { status: 500 },
          );
        }
        return null;
      },
    });
    const upload = createCloudinaryUploadAdapter({
      fetch: fetchMock,
      chunkSize: 6_000_000,
      retryDelayMs: 1,
    });
    const file = new File([new Uint8Array(13_000_000)], 'clip.mp4', {
      type: 'video/mp4',
    });
    const context = ctx(file);
    const result = await upload(context);

    const uploads = calls.filter((c) => c.url.includes('api.cloudinary.com'));
    expect(uploads.map((c) => c.headers['Content-Range'])).toEqual([
      'bytes 0-5999999/13000000',
      'bytes 6000000-11999999/13000000',
      'bytes 6000000-11999999/13000000', // retried, same range
      'bytes 12000000-12999999/13000000',
    ]);
    const ids = new Set(uploads.map((c) => c.headers['X-Unique-Upload-Id']));
    expect(ids.size).toBe(1);
    expect([...ids][0]).toBe(
      JSON.parse(calls[0].body as string).uploadId,
    );
    expect(context.onProgress).toHaveBeenLastCalledWith(13_000_000, 13_000_000);
    expect(result.path).toContain('upload_0123456789abcdef');
  });

  it('re-signs once with the same upload id after a 401', async () => {
    let first = true;
    const { calls, fetchMock } = mockCloudinary({
      onUpload: () => {
        if (first) {
          first = false;
          return Response.json(
            { error: { message: 'Invalid Signature' } },
            { status: 401 },
          );
        }
        return null;
      },
    });
    const upload = createCloudinaryUploadAdapter({
      fetch: fetchMock,
      retryDelayMs: 1,
    });
    await upload(ctx(new File(['x'], 'a.png', { type: 'image/png' })));
    const signs = calls.filter((c) => c.url.endsWith('/sign'));
    expect(signs).toHaveLength(2);
    expect(JSON.parse(signs[0].body as string).uploadId).toBe(
      JSON.parse(signs[1].body as string).uploadId,
    );
  });

  it('rejects chunk sizes Cloudinary would refuse', () => {
    expect(() =>
      createCloudinaryUploadAdapter({ chunkSize: 5_000_000 }),
    ).toThrow(/chunkSize must be/);
    expect(() =>
      createCloudinaryUploadAdapter({ chunkSize: 101_000_000 }),
    ).toThrow(/chunkSize must be/);
  });

  it('drives the resumable controller (persisted session, chunked)', async () => {
    const { calls, fetchMock } = mockCloudinary({
      sign: () =>
        Response.json(
          signedBody({
            resourceType: 'video',
            uploadUrl:
              'https://api.cloudinary.com/v1_1/demo-cloud/video/upload',
          }),
        ),
    });
    const storage = createMemoryResumableUploadStorage();
    const adapter = createCloudinaryResumableAdapter({
      fetch: fetchMock,
      chunkSize: 6_000_000,
      storage,
      retryDelayMs: 1,
    });
    const file = new File([new Uint8Array(13_000_000)], 'clip.mp4', {
      type: 'video/mp4',
      lastModified: 1700000000000,
    });
    const controller = createResumableUpload(file, adapter, {
      fieldName: 'video',
    });
    const result = await controller.start();
    expect(result.path).toContain('upload_0123456789abcdef');
    expect(result.sessionId).toBeTruthy();
    const uploads = calls.filter((c) => c.url.includes('api.cloudinary.com'));
    expect(uploads.map((c) => c.headers['Content-Range'])).toEqual([
      'bytes 0-5999999/13000000',
      'bytes 6000000-11999999/13000000',
      'bytes 12000000-12999999/13000000',
    ]);
    // Session id is the X-Unique-Upload-Id, and completion
    // cleared the persisted session.
    expect(uploads[0].headers['X-Unique-Upload-Id']).toBe(result.sessionId);
    expect(await storage.list?.()).toEqual([]);
  });
});

describe('cloudinary small-file + error surfacing', () => {
  it('resumable adapter sends a small PNG single-shot, no chunk headers', async () => {
    const { calls, fetchMock } = mockCloudinary();
    const adapter = createCloudinaryResumableAdapter({
      fetch: fetchMock,
      chunkSize: 6_000_000,
      storage: createMemoryResumableUploadStorage(),
      retryDelayMs: 1,
    });
    const file = new File(['png-bytes'], 'photo.png', {
      type: 'image/png',
      lastModified: 1700000000000,
    });
    const controller = createResumableUpload(file, adapter, {
      fieldName: 'images',
    });
    const result = await controller.start();
    expect(result.path).toContain('upload_0123456789abcdef');
    const uploads = calls.filter((c) => c.url.includes('api.cloudinary.com'));
    expect(uploads).toHaveLength(1);
    // Chunked mode (X-Unique-Upload-Id + Content-Range) is only
    // for multi-chunk files; a sub-5MB first chunk is rejected.
    expect(uploads[0].headers['Content-Range']).toBeUndefined();
    expect(uploads[0].headers['X-Unique-Upload-Id']).toBeUndefined();
  });

  it('surfaces Cloudinary error detail with status', async () => {
    const { fetchMock } = mockCloudinary({
      onUpload: () =>
        Response.json(
          { error: { message: 'Invalid Signature abc. String to sign - x' } },
          { status: 401 },
        ),
    });
    const upload = createCloudinaryUploadAdapter({
      fetch: fetchMock,
      retryDelayMs: 1,
    });
    await expect(
      upload(ctx(new File(['x'], 'a.png', { type: 'image/png' }))),
    ).rejects.toThrow(
      'Cloudinary upload failed (401): Invalid Signature abc. String to sign - x',
    );
  });
});
