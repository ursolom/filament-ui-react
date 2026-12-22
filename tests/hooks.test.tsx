/**
 * Public hooks: useResource / useTableQuery / useForm / useUpload /
 * useAsyncOptions wrapping the adapter contracts.
 */
import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  useAsyncOptions,
  useForm,
  useResource,
  useTableQuery,
  useUpload,
} from '../src/hooks';
import { TextInput } from '../src/components/forms/TextInput';
import { Form } from '../src/components/schemas/Form';
import { Schema } from '../src/components/schemas/schema';
import { DataTable } from '../src/components/tables/DataTable';
import { NotificationProvider } from '../src/components/notifications';

describe('useResource', () => {
  it('fetches an endpoint, unwraps {data}, refetches and mutates', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ data: { id: 1, name: 'Alpha' } }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() =>
      useResource<{ id: number; name: string }>('/api/products/1'),
    );
    await waitFor(() => expect(result.current.data?.name).toBe('Alpha'));
    expect(result.current.loading).toBe(false);
    act(() => result.current.setData((prev) => ({ ...prev!, name: 'Beta' })));
    expect(result.current.data?.name).toBe('Beta');
    await act(async () => result.current.refetch());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    vi.unstubAllGlobals();
  });

  it('surfaces errors and respects enabled', async () => {
    const fetcher = vi.fn(async () => {
      throw new Error('down');
    });
    const { result, rerender } = renderHook(
      ({ enabled }) => useResource(fetcher, { enabled }),
      { initialProps: { enabled: false } },
    );
    expect(fetcher).not.toHaveBeenCalled();
    rerender({ enabled: true });
    await waitFor(() => expect(result.current.error?.message).toBe('down'));
  });
});

describe('useTableQuery', () => {
  it('fetches pages, resets page on search, spreads into DataTable', async () => {
    const source = vi.fn(async (query: { page: number; search: string }) => ({
      records: [{ id: '1', name: `Page ${query.page} ${query.search}`.trim() }],
      total: 30,
    }));
    const { result } = renderHook(() => useTableQuery(source));
    await waitFor(() => expect(result.current.records).toHaveLength(1));
    expect(result.current.total).toBe(30);

    act(() => result.current.setQuery({ page: 3 }));
    await waitFor(() =>
      expect(source.mock.calls.at(-1)?.[0]).toMatchObject({ page: 3 }),
    );
    act(() => result.current.setQuery({ search: 'alp' }));
    await waitFor(() =>
      expect(source.mock.calls.at(-1)?.[0]).toMatchObject({
        page: 1,
        search: 'alp',
      }),
    );
    expect(result.current.tableProps.serverSide).toBe(true);
    expect(result.current.tableProps.totalRecords).toBe(30);
  });

  it('tableProps drive a serverSide DataTable without double-paging', async () => {
    function Harness() {
      const table = useTableQuery<{ id: string; name: string }>(async () => ({
        records: [{ id: '9', name: 'Server Row' }],
        total: 25,
      }));
      return (
        <NotificationProvider>
          <DataTable
            {...table.tableProps}
            columns={[{ name: 'name', label: 'Name', searchable: true }]}
            searchable
            searchDebounceMs={0}
          />
        </NotificationProvider>
      );
    }
    render(<Harness />);
    expect(await screen.findByText('Server Row')).toBeInTheDocument();
  });
});

describe('useForm', () => {
  it('tracks dirty, validates, submits to endpoint, maps 422', async () => {
    const fetchMock = vi.fn(async () =>
      Response.json({ errors: { name: ['Taken'] } }, { status: 422 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() =>
      useForm({
        initialValues: { name: '' },
        endpoint: { url: '/api/products', method: 'POST' },
        validate: (values) =>
          values.name ? null : { name: ['Required'] },
      }),
    );
    expect(result.current.dirty).toBe(false);
    await act(async () => {
      expect(await result.current.handleSubmit()).toBe(false);
    });
    expect(result.current.errors).toEqual({ name: ['Required'] });
    expect(fetchMock).not.toHaveBeenCalled();

    act(() => result.current.setValue('name', 'Alpha'));
    expect(result.current.dirty).toBe(true);
    expect(result.current.errors).toEqual({});
    await act(async () => {
      expect(await result.current.handleSubmit()).toBe(false);
    });
    expect(result.current.errors).toEqual({ name: ['Taken'] });
    expect(result.current.submitError).toBeTruthy();
    act(() => result.current.reset());
    expect(result.current.values).toEqual({ name: '' });
    expect(result.current.dirty).toBe(false);
    vi.unstubAllGlobals();
  });

  it('schemaProps + formProps wire Schema/Form end to end', async () => {
    const submit = vi.fn(async () => ({ id: 1 }));
    const onSuccess = vi.fn();
    function Harness() {
      const form = useForm({
        initialValues: { name: 'Alpha' },
        submit,
        onSuccess,
      });
      return (
        <Schema {...form.schemaProps}>
          <Form {...form.formProps}>
            <TextInput name="name" label="Name" />
            <button type="submit">Save</button>
          </Form>
        </Schema>
      );
    }
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect((submit.mock.calls[0] as unknown as [{ data: unknown }])[0].data).toEqual({ name: 'Alpha' });
  });
});

describe('useUpload', () => {
  it('imperative upload stores path, remove deletes server-side', async () => {
    const onDelete = vi.fn(async () => {});
    const { result } = renderHook(() =>
      useUpload({
        multiple: true,
        onDelete,
        onUpload: async ({ onProgress }) => {
          onProgress(5, 10);
          return { id: 7, path: 'avatars/7.png', url: '/avatars/7.png' };
        },
      }),
    );
    const file = new File(['hello'], 'a.png', { type: 'image/png' });
    let stored: Awaited<ReturnType<typeof result.current.uploadFile>>;
    await act(async () => {
      stored = await result.current.uploadFile(file);
    });
    expect(stored!.path).toBe('avatars/7.png');
    expect(result.current.paths).toEqual(['avatars/7.png']);
    expect(result.current.uploading).toBe(false);
    expect(result.current.uploadProps.multiple).toBe(true);

    await act(async () => result.current.remove(stored!));
    expect(onDelete).toHaveBeenCalledWith(
      expect.objectContaining({ id: '7' }),
    );
    expect(result.current.files).toEqual([]);
  });

  it('uploadProps onChange syncs FileUpload value shape', () => {
    const { result } = renderHook(() => useUpload());
    act(() =>
      result.current.uploadProps.onChange({
        id: '1',
        name: 'x.pdf',
        size: 3,
        type: 'application/pdf',
        path: 'docs/x.pdf',
      }),
    );
    expect(result.current.files).toHaveLength(1);
    expect(result.current.uploadProps.value).toMatchObject({ id: '1' });
    expect(result.current.paths).toEqual(['docs/x.pdf']);
  });
});

describe('useAsyncOptions', () => {
  it('loads and searches options', async () => {
    const loader = vi.fn(async (query: string) => [
      { value: query || 'all', label: query || 'All' },
    ]);
    const { result } = renderHook(() =>
      useAsyncOptions(loader, { debounceMs: 0 }),
    );
    await waitFor(() =>
      expect(result.current.options).toEqual([{ value: 'all', label: 'All' }]),
    );
    act(() => result.current.setSearch('ac'));
    await waitFor(() =>
      expect(result.current.options).toEqual([{ value: 'ac', label: 'ac' }]),
    );
    await expect(result.current.loadOptions('zz')).resolves.toEqual([
      { value: 'zz', label: 'zz' },
    ]);
  });
});
