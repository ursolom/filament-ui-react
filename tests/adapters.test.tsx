/**
 * Backend adapters: endpoint objects + handler functions connecting
 * components to any backend (upload, table data source, form submit,
 * select options, action request).
 */
import { act, render, screen, waitFor } from '@testing-library/react';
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
  type TableDataSource,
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


describe('table query serialization (filter shapes)', () => {
  it('serializes multi-select, date-range, nested, boolean and query-builder filters', () => {
    const rules = {
      type: 'group',
      boolean: 'or',
      rules: [
        { type: 'constraint', field: 'price', operator: '>', value: 10 },
        {
          type: 'group',
          boolean: 'and',
          rules: [
            { type: 'constraint', field: 'status', operator: 'is', value: 'active' },
          ],
        },
      ],
    };
    const params = tableQueryToSearchParams({
      search: '',
      columnSearch: {},
      filters: {
        tags: ['x', 'y'],
        created: { from: '2026-01-01', to: '2026-01-31' },
        price: { min: { amount: 5 } },
        is_visible: false,
        stock: 0,
        items: [{ id: 1 }, { id: 2 }],
        when: new Date('2026-01-02T03:04:05.000Z'),
        rules,
        untouched: { type: 'group', boolean: 'and', rules: [] },
        empty: [],
        blank: '',
      },
      sortDirection: 'asc',
      page: 1,
      perPage: 10,
      group: 'status',
      groupDirection: 'desc',
    });
    expect(params.getAll('filter[tags][]')).toEqual(['x', 'y']);
    expect(params.get('filter[created][from]')).toBe('2026-01-01');
    expect(params.get('filter[created][to]')).toBe('2026-01-31');
    expect(params.get('filter[price][min][amount]')).toBe('5');
    expect(params.get('filter[is_visible]')).toBe('false');
    expect(params.get('filter[stock]')).toBe('0');
    expect(params.get('filter[items][0][id]')).toBe('1');
    expect(params.get('filter[items][1][id]')).toBe('2');
    expect(params.get('filter[when]')).toBe('2026-01-02T03:04:05.000Z');
    // Query-builder tree travels as one JSON param, never [object Object].
    expect(JSON.parse(params.get('filter[rules]') ?? '')).toEqual(rules);
    expect(params.toString()).not.toContain('object');
    // Inactive shapes are omitted entirely.
    expect(params.get('filter[untouched]')).toBeNull();
    expect(params.get('filter[empty]')).toBeNull();
    expect(params.get('filter[blank]')).toBeNull();
    expect(params.get('group')).toBe('status');
    expect(params.get('group_direction')).toBe('desc');
  });
});

interface ServerRow {
  id: string;
  name: string;
  price: number;
  status: string;
}

function pageOf(total: number) {
  return async (query: TableQueryState) => {
    const perPage = query.perPage === 'all' ? total : query.perPage;
    const start = (query.page - 1) * perPage;
    const records: ServerRow[] = Array.from(
      { length: Math.max(0, Math.min(perPage, total - start)) },
      (_, i) => ({
        id: String(start + i + 1),
        name: `Row ${start + i + 1}`,
        price: start + i + 1,
        status: 'active',
      }),
    );
    return { records, total };
  };
}

function renderServerTable(
  dataSource: TableDataSource<ServerRow>,
  extra: Record<string, unknown> = {},
) {
  return render(
    <NotificationProvider>
      <DataTable<ServerRow>
        columns={[
          { name: 'name', label: 'Name', searchable: true, individuallySearchable: true },
          { name: 'price', label: 'Price', sortable: true },
          { name: 'status', label: 'Status' },
        ]}
        dataSource={dataSource}
        searchable
        searchDebounceMs={0}
        filtersLayout="above-content"
        filters={[
          {
            name: 'status',
            kind: 'select',
            label: 'Status',
            options: [{ value: 'active', label: 'Active' }],
          },
        ]}
        {...extra}
      />
    </NotificationProvider>,
  );
}

describe('DataTable server mode', () => {
  it('fetches per page change with exact perPage; total drives internal pagination', async () => {
    const dataSource = vi.fn(pageOf(35));
    renderServerTable(dataSource);
    expect(await screen.findByText('Row 1')).toBeInTheDocument();
    expect(screen.getByText('Showing 1 to 10 of 35 results')).toBeInTheDocument();
    expect(dataSource.mock.calls[0][0]).toMatchObject({ page: 1, perPage: 10 });

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Row 11')).toBeInTheDocument();
    expect(dataSource.mock.calls.at(-1)?.[0]).toMatchObject({ page: 2, perPage: 10 });

    await userEvent.click(screen.getByRole('button', { name: 'Go to page 4' }));
    expect(await screen.findByText('Row 35')).toBeInTheDocument();
    expect(screen.getByText('Showing 31 to 35 of 35 results')).toBeInTheDocument();
    expect(dataSource.mock.calls.at(-1)?.[0]).toMatchObject({ page: 4, perPage: 10 });

    // Per-page change resets to page 1 and refetches with the new size.
    await userEvent.selectOptions(
      screen.getAllByLabelText('Per page')[0],
      '25',
    );
    await waitFor(() =>
      expect(dataSource.mock.calls.at(-1)?.[0]).toMatchObject({
        page: 1,
        perPage: 25,
      }),
    );
    expect(await screen.findByText('Showing 1 to 25 of 35 results')).toBeInTheDocument();
  });

  it('passes search, column search, filter and sort in the query, resetting page', async () => {
    const dataSource = vi.fn(pageOf(35));
    renderServerTable(dataSource, { initialQuery: { page: 2 } });
    expect(await screen.findByText('Row 11')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Search'), 'alp');
    await waitFor(() =>
      expect(dataSource.mock.calls.at(-1)?.[0]).toMatchObject({
        search: 'alp',
        page: 1,
        perPage: 10,
      }),
    );

    await userEvent.type(screen.getByLabelText('Search Name'), 'row');
    await waitFor(() =>
      expect(dataSource.mock.calls.at(-1)?.[0]).toMatchObject({
        columnSearch: { name: 'row' },
        page: 1,
      }),
    );

    await userEvent.click(screen.getByRole('button', { name: /sort by price/i }));
    await waitFor(() =>
      expect(dataSource.mock.calls.at(-1)?.[0]).toMatchObject({
        sortColumn: 'price',
        sortDirection: 'asc',
        page: 1,
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: /sort by price/i }));
    await waitFor(() =>
      expect(dataSource.mock.calls.at(-1)?.[0]).toMatchObject({
        sortColumn: 'price',
        sortDirection: 'desc',
      }),
    );

    const trigger = (await screen.findAllByRole('combobox'))[0];
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole('option', { name: 'Active' }));
    await waitFor(() =>
      expect(dataSource.mock.calls.at(-1)?.[0]).toMatchObject({
        filters: { status: 'active' },
        page: 1,
      }),
    );
  });

  it('initialQuery seeds page/perPage/search/sort/filters/group without a mount reset', async () => {
    const dataSource = vi.fn(pageOf(100));
    const onDataSourceSuccess = vi.fn();
    renderServerTable(dataSource, {
      groups: [{ name: 'status', label: 'Status' }],
      onDataSourceSuccess,
      initialQuery: {
        page: 3,
        perPage: 25,
        search: 'alp',
        sortColumn: 'price',
        sortDirection: 'desc',
        filters: { status: 'active' },
        group: 'status',
        groupDirection: 'desc',
      },
    });
    expect(await screen.findByText('Row 51')).toBeInTheDocument();
    expect(screen.getByText('Showing 51 to 75 of 100 results')).toBeInTheDocument();
    expect(screen.getByLabelText('Search')).toHaveValue('alp');
    expect(dataSource).toHaveBeenCalledTimes(1);
    expect(dataSource.mock.calls[0][0]).toMatchObject({
      page: 3,
      perPage: 25,
      search: 'alp',
      sortColumn: 'price',
      sortDirection: 'desc',
      filters: { status: 'active' },
      group: 'status',
      groupDirection: 'desc',
    });
    expect(onDataSourceSuccess).toHaveBeenCalledWith(
      expect.objectContaining({ total: 100 }),
      expect.objectContaining({ page: 3, perPage: 25 }),
    );
    // Debounce mount pass must not bounce the page back to 1.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });
    expect(dataSource).toHaveBeenCalledTimes(1);
  });

  it('shows skeleton on first load, keeps previous rows while refetching', async () => {
    const pending: ((value: { records: ServerRow[]; total: number }) => void)[] = [];
    const dataSource = vi.fn(
      () =>
        new Promise<{ records: ServerRow[]; total: number }>((resolve) => {
          pending.push(resolve);
        }),
    );
    const { container } = renderServerTable(dataSource);
    expect(screen.getAllByTestId('table-skeleton-bar').length).toBeGreaterThan(0);
    expect(container.querySelector('.fi-ta-ctn')).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      pending[0]({ records: [{ id: '1', name: 'Row 1', price: 1, status: 'active' }], total: 35 });
    });
    expect(await screen.findByText('Row 1')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(dataSource).toHaveBeenCalledTimes(2));
    // Previous page stays visible; no skeleton flash.
    expect(screen.getByText('Row 1')).toBeInTheDocument();
    expect(screen.queryByTestId('table-skeleton-bar')).not.toBeInTheDocument();
    expect(container.querySelector('.fi-ta-ctn')).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      pending[1]({ records: [{ id: '11', name: 'Row 11', price: 11, status: 'active' }], total: 35 });
    });
    expect(await screen.findByText('Row 11')).toBeInTheDocument();
    expect(container.querySelector('.fi-ta-ctn')).not.toHaveAttribute('aria-busy');
  });

  it('reloadKey refetches; refetch error keeps rows and Retry recovers', async () => {
    const onDataSourceError = vi.fn();
    const dataSource = vi
      .fn()
      .mockResolvedValueOnce({
        records: [{ id: '1', name: 'Before', price: 1, status: 'active' }],
        total: 1,
      })
      .mockRejectedValueOnce(new Error('Backend down'))
      .mockResolvedValue({
        records: [{ id: '1', name: 'After', price: 1, status: 'active' }],
        total: 1,
      });
    const view = (reloadKey: number) => (
      <NotificationProvider>
        <DataTable<ServerRow>
          columns={[{ name: 'name', label: 'Name', searchable: true }]}
          dataSource={dataSource}
          searchDebounceMs={0}
          reloadKey={reloadKey}
          onDataSourceError={onDataSourceError}
        />
      </NotificationProvider>
    );
    const { rerender } = render(view(0));
    expect(await screen.findByText('Before')).toBeInTheDocument();

    rerender(view(1));
    expect(await screen.findByRole('alert')).toHaveTextContent('Backend down');
    expect(onDataSourceError).toHaveBeenCalledTimes(1);
    // Previous rows survive the failed refetch.
    expect(screen.getByText('Before')).toBeInTheDocument();
    expect(dataSource.mock.calls[1][0]).toMatchObject({ page: 1, perPage: 10 });

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(await screen.findByText('After')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('clamps the page and refetches when total shrinks below it', async () => {
    let total = 35;
    const dataSource = vi.fn((query: TableQueryState) => pageOf(total)(query));
    const view = (reloadKey: number) => (
      <NotificationProvider>
        <DataTable<ServerRow>
          columns={[{ name: 'name', label: 'Name', searchable: true }]}
          dataSource={dataSource}
          searchDebounceMs={0}
          reloadKey={reloadKey}
        />
      </NotificationProvider>
    );
    const { rerender } = render(view(0));
    expect(await screen.findByText('Row 1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Go to page 4' }));
    expect(await screen.findByText('Row 35')).toBeInTheDocument();

    total = 15;
    rerender(view(1));
    // Page 4 no longer exists: clamp to page 2 and fetch it.
    expect(await screen.findByText('Row 15')).toBeInTheDocument();
    expect(screen.getByText('Showing 11 to 15 of 15 results')).toBeInTheDocument();
    expect(dataSource.mock.calls.at(-1)?.[0]).toMatchObject({ page: 2, perPage: 10 });
  });

  it('aborts stale requests and ignores their late results', async () => {
    const pending: {
      resolve: (value: { records: ServerRow[]; total: number }) => void;
      signal: AbortSignal;
    }[] = [];
    const dataSource = vi.fn(
      (query: TableQueryState & { signal: AbortSignal }) =>
        new Promise<{ records: ServerRow[]; total: number }>((resolve) => {
          pending.push({ resolve, signal: query.signal });
        }),
    );
    const view = (reloadKey: number) => (
      <NotificationProvider>
        <DataTable<ServerRow>
          columns={[{ name: 'name', label: 'Name', searchable: true }]}
          dataSource={dataSource}
          searchDebounceMs={0}
          reloadKey={reloadKey}
        />
      </NotificationProvider>
    );
    const { rerender } = render(view(0));
    await waitFor(() => expect(pending).toHaveLength(1));
    rerender(view(1));
    await waitFor(() => expect(pending).toHaveLength(2));
    expect(pending[0].signal.aborted).toBe(true);
    expect(pending[1].signal.aborted).toBe(false);

    await act(async () => {
      pending[1].resolve({
        records: [{ id: '2', name: 'Fresh', price: 2, status: 'active' }],
        total: 1,
      });
    });
    expect(await screen.findByText('Fresh')).toBeInTheDocument();
    await act(async () => {
      pending[0].resolve({
        records: [{ id: '1', name: 'Stale', price: 1, status: 'active' }],
        total: 1,
      });
    });
    expect(screen.queryByText('Stale')).not.toBeInTheDocument();
    expect(screen.getByText('Fresh')).toBeInTheDocument();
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
