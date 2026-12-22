/**
 * Backend adapters: endpoint objects + handler functions connecting
 * components to any backend (upload, table data source, form submit,
 * select options, action request).
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  AdapterHttpError,
  appendQueryParams,
  fillUrlTemplate,
  mapValidationErrors,
} from '../src/adapters';
import { runActionRequest } from '../src/components/actions/types';
import {
  mapUploadResponse,
  uploadFileToEndpoint,
} from '../src/components/forms/FileUpload';
import {
  createSelectOptionsLoader,
  mapSelectOption,
} from '../src/components/forms/Select';
import { TextInput } from '../src/components/forms/TextInput';
import { Form } from '../src/components/schemas/Form';
import { Schema } from '../src/components/schemas/schema';
import { DataTable } from '../src/components/tables/DataTable';
import {
  createTableDataSource,
  mapTableResponse,
  tableQueryToSearchParams,
  type TableQueryState,
} from '../src/components/tables/types';
import { NotificationProvider } from '../src/components/notifications';

const query: TableQueryState = {
  search: 'alp',
  columnSearch: { name: 'a' },
  filters: { status: 'active', tags: ['x', 'y'], price: { min: 1, max: '' } },
  sortColumn: 'price',
  sortDirection: 'desc',
  page: 2,
  perPage: 25,
  group: 'status',
};

describe('shared adapter helpers', () => {
  it('fills url templates and appends params', () => {
    expect(fillUrlTemplate('/api/products/{id}', { id: 7 })).toBe(
      '/api/products/7',
    );
    expect(fillUrlTemplate('/api/{missing}', {})).toBe('/api/{missing}');
    expect(appendQueryParams('/api/x?a=1', { b: 2, c: '', d: [1, 2] })).toBe(
      '/api/x?a=1&b=2&d=1&d=2',
    );
  });

  it('maps validation error shapes', () => {
    expect(mapValidationErrors({ errors: { name: ['Required'] } })).toEqual({
      name: ['Required'],
    });
    expect(mapValidationErrors({ name: ['Required'] })).toEqual({
      name: ['Required'],
    });
    expect(
      mapValidationErrors({
        detail: [{ loc: ['body', 'name'], msg: 'field required' }],
      }),
    ).toEqual({ name: ['field required'] });
    expect(mapValidationErrors({ id: 1, name: 'ok', extra: {} })).toEqual({});
  });
});

describe('table data source adapter', () => {
  it('serializes the query state', () => {
    const params = tableQueryToSearchParams(query);
    expect(params.get('search')).toBe('alp');
    expect(params.get('page')).toBe('2');
    expect(params.get('per_page')).toBe('25');
    expect(params.get('sort')).toBe('price');
    expect(params.get('direction')).toBe('desc');
    expect(params.get('filter[status]')).toBe('active');
    expect(params.getAll('filter[tags][]')).toEqual(['x', 'y']);
    expect(params.get('filter[price][min]')).toBe('1');
    expect(params.get('filter[price][max]')).toBeNull();
    expect(params.get('column_search[name]')).toBe('a');
  });

  it('maps common paginated response shapes', () => {
    expect(mapTableResponse([{ id: 1 }])).toEqual({
      records: [{ id: 1 }],
      total: 1,
    });
    expect(mapTableResponse({ data: [{ id: 1 }], meta: { total: 9 } })).toEqual(
      { records: [{ id: 1 }], total: 9 },
    );
    expect(mapTableResponse({ results: [], count: 3 })).toEqual({
      records: [],
      total: 3,
    });
  });

  it('endpoint data source fetches with headers + signal', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ data: [{ id: 1, name: 'Alpha' }], total: 41 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const source = createTableDataSource({
      url: '/api/products',
      headers: () => ({ Authorization: 'Bearer t' }),
    });
    const result = await source({ ...query, signal: new AbortController().signal });
    expect(result).toEqual({ records: [{ id: 1, name: 'Alpha' }], total: 41 });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain('/api/products?');
    expect(url).toContain('filter%5Bstatus%5D=active');
    expect((init.headers as Record<string, string>).Authorization).toBe(
      'Bearer t',
    );
    vi.unstubAllGlobals();
  });

  it('DataTable renders server pages and reports errors with retry', async () => {
    const dataSource = vi
      .fn()
      .mockRejectedValueOnce(new Error('Backend down'))
      .mockResolvedValue({
        records: [{ id: '1', name: 'Server Alpha' }],
        total: 1,
      });
    render(
      <NotificationProvider>
        <DataTable
          columns={[{ name: 'name', label: 'Name', searchable: true }]}
          dataSource={dataSource}
          searchDebounceMs={0}
        />
      </NotificationProvider>,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent('Backend down');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('Server Alpha')).toBeInTheDocument();
    expect(dataSource.mock.calls[0][0]).toMatchObject({ page: 1, perPage: 10 });
    expect(dataSource.mock.calls[0][0].signal).toBeInstanceOf(AbortSignal);
  });
});

describe('form submit adapter', () => {
  it('endpoint posts mapped data and maps 422 errors onto fields', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json(
        { errors: { name: ['Name is taken'] } },
        { status: 422 },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const onSubmitError = vi.fn();
    render(
      <Schema defaultState={{ name: 'Alpha' }}>
        <Form
          endpoint={{
            url: '/api/products',
            method: 'POST',
            mapData: (data) => ({ title: data.name }),
          }}
          onSubmitError={onSubmitError}
        >
          <TextInput name="name" label="Name" />
          <button type="submit">Save</button>
        </Form>
      </Schema>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(onSubmitError).toHaveBeenCalled());
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({ title: 'Alpha' });
    expect(await screen.findByText('Name is taken')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it('handler receives schema state', async () => {
    const submit = vi.fn(async () => ({ id: 3 }));
    const onSubmitSuccess = vi.fn();
    render(
      <Schema defaultState={{ name: 'Beta' }}>
        <Form submit={submit} onSubmitSuccess={onSubmitSuccess}>
          <TextInput name="name" label="Name" />
          <button type="submit">Create</button>
        </Form>
      </Schema>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    await waitFor(() =>
      expect(onSubmitSuccess).toHaveBeenCalledWith({ id: 3 }, { name: 'Beta' }),
    );
  });
});

describe('select options adapter', () => {
  it('maps rows and loads from an endpoint', async () => {
    expect(mapSelectOption({ id: 2, name: 'Brand' })).toEqual({
      value: 2,
      label: 'Brand',
    });
    const fetchMock = vi.fn(async () =>
      Response.json({ data: [{ id: 1, name: 'Acme' }] }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const load = createSelectOptionsLoader({ url: '/api/brands' });
    await expect(load('ac')).resolves.toEqual([{ value: 1, label: 'Acme' }]);
    expect((fetchMock.mock.calls[0] as unknown[])[0]).toBe(
      '/api/brands?search=ac',
    );
    vi.unstubAllGlobals();
  });
});

describe('action request adapter', () => {
  it('fills url placeholders and sends form data', async () => {
    const fetchMock = vi.fn(async () => Response.json({ ok: true }));
    vi.stubGlobal('fetch', fetchMock);
    await runActionRequest(
      { url: '/api/products/{id}', method: 'PATCH' },
      { record: { id: 5 }, data: { price: 10 } },
    );
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/products/5');
    expect(JSON.parse(init.body as string)).toEqual({ price: 10 });
    vi.unstubAllGlobals();
  });

  it('bulk actions send selected ids; failures throw AdapterHttpError', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ message: 'Nope' }, { status: 403 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await expect(
      runActionRequest(
        { url: '/api/products/bulk-delete' },
        { selectedIds: ['1', '2'], data: {} },
      ),
    ).rejects.toBeInstanceOf(AdapterHttpError);
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({ ids: ['1', '2'] });
    vi.unstubAllGlobals();
  });
});

describe('file upload adapter', () => {
  it('maps common upload responses', () => {
    expect(
      mapUploadResponse({ data: { id: 9, path: 'a/b.png', url: 'https://x/b.png' } }),
    ).toMatchObject({ id: 9, path: 'a/b.png', url: 'https://x/b.png' });
    expect(mapUploadResponse('avatars/1.png')).toEqual({
      path: 'avatars/1.png',
      id: 'avatars/1.png',
    });
    expect(mapUploadResponse({ file_url: 'https://x/f.pdf', filename: 'f.pdf' }))
      .toMatchObject({ url: 'https://x/f.pdf', name: 'f.pdf' });
  });

  it('endpoint upload posts FormData with progress', async () => {
    class FakeXHR {
      upload: { onprogress?: (e: unknown) => void } = {};
      status = 201;
      responseText = JSON.stringify({ id: 4, path: 'up/a.png', url: '/up/a.png' });
      onload?: () => void;
      onerror?: () => void;
      onabort?: () => void;
      headers: Record<string, string> = {};
      method = '';
      url = '';
      body?: FormData;
      open(method: string, url: string) {
        this.method = method;
        this.url = url;
      }
      setRequestHeader(key: string, value: string) {
        this.headers[key] = value;
      }
      abort() {
        this.onabort?.();
      }
      send(body: FormData) {
        this.body = body;
        this.upload.onprogress?.({ lengthComputable: true, loaded: 5, total: 10 });
        this.onload?.();
      }
    }
    const instances: FakeXHR[] = [];
    vi.stubGlobal(
      'XMLHttpRequest',
      class extends FakeXHR {
        constructor() {
          super();
          instances.push(this);
        }
      },
    );
    const onProgress = vi.fn();
    const file = new File(['hello'], 'a.png', { type: 'image/png' });
    const result = await uploadFileToEndpoint(
      {
        url: '/api/uploads',
        fieldName: 'image',
        headers: { Authorization: 'Bearer t' },
        data: { folder: 'avatars' },
      },
      {
        file,
        fieldName: 'avatar',
        onProgress,
        signal: new AbortController().signal,
      },
    );
    expect(result).toMatchObject({ id: 4, path: 'up/a.png' });
    expect(onProgress).toHaveBeenCalledWith(5, 10);
    expect(instances[0].headers.Authorization).toBe('Bearer t');
    expect(instances[0].body?.get('folder')).toBe('avatars');
    expect((instances[0].body?.get('image') as File).name).toBe('a.png');
    vi.unstubAllGlobals();
  });
});
