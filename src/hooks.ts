/**
 * Public hooks — headless state + backend wiring for the components.
 *
 * Every hook wraps the same adapter contracts the components accept
 * as props, so you can choose per screen:
 *   - declarative: <DataTable dataSource={...} />, <Form endpoint>
 *   - headless:    const table = useTableQuery(...); spread
 *                  table.tableProps into <DataTable /> and keep full
 *                  control of query state, refetching and errors.
 *
 * All hooks accept either a handler function (any transport) or a
 * declarative endpoint object, are fully typed, abort stale
 * requests, and never assume a backend response shape beyond the
 * documented default mappings (overridable everywhere).
 *
 * Import from 'filament-ui-react/hooks' (or the package root).
 * These are client hooks: use them in client components.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import {
  AdapterHttpError,
  adapterFetch,
  fillUrlTemplate,
  mapValidationErrors,
  resolveAdapterHeaders,
  type AdapterHeaders,
} from './adapters';
import {
  createSelectOptionsLoader,
  uploadFileToEndpoint,
  type FileDeleteHandler,
  type FileUploadAdapter,
  type FileUploadResult,
  type SelectOptionsEndpoint,
} from './adapters';
import type {
  AdapterOptionsLoader,
  UploadedFileItem,
} from './adapters';
import type { FieldOptionsEntry } from './components/forms/types';
import type {
  FormSubmitAdapter,
  FormSubmitEndpoint,
} from './adapters';
import {
  ResumableUploadCancelledError,
  createResumableUpload,
  discardPersistedResumableUpload,
  listPersistedResumableUploads,
  resolveResumableUpload,
  type ResumableUploadController,
  type ResumableUploadOptions,
  type ResumableUploadProgress,
  type ResumableUploadProp,
  type ResumableUploadResult,
  type ResumableUploadSession,
  type ResumableUploadSnapshot,
  type ResumableUploadSource,
  type ResumableUploadStatus,
} from './components/forms/resumable-upload';

export type {
  ResumableChunkedEndpoint,
  ResumableTusEndpoint,
  ResumableUploadAdapter,
  ResumableUploadController,
  ResumableUploadEndpoint,
  ResumableUploadOptions,
  ResumableUploadProgress,
  ResumableUploadProp,
  ResumableUploadResult,
  ResumableUploadSession,
  ResumableUploadSnapshot,
  ResumableUploadSource,
  ResumableUploadStatus,
  ResumableUploadStorage,
} from './components/forms/resumable-upload';
export {
  ResumableUploadCancelledError,
  createResumableUpload,
  createResumableUploadHandler,
  listPersistedResumableUploads,
  uploadFileResumable,
} from './components/forms/resumable-upload';
import {
  createTableDataSource,
  type TableDataEndpoint,
  type TableDataResult,
  type TableDataSource,
  type TableQueryState,
} from './components/tables/types';

/* ------------------------------------------------------------------ */
/* useResource                                                         */
/* ------------------------------------------------------------------ */

export interface ResourceEndpoint<T> {
  url: string;
  headers?: AdapterHeaders;
  credentials?: RequestCredentials;
  /** Map the JSON body to T (default: body as-is, unwrapping {data}) */
  mapResponse?: (body: unknown) => T;
}

export type ResourceFetcher<T> = (ctx: {
  signal: AbortSignal;
}) => Promise<T>;

export interface UseResourceOptions<T> {
  initialData?: T;
  /** Set false to defer fetching (e.g. until an id exists) */
  enabled?: boolean;
  onError?: (error: Error) => void;
}

export interface UseResourceResult<T> {
  data: T | undefined;
  loading: boolean;
  error: Error | null;
  /** Re-run the fetcher (aborts any in-flight request) */
  refetch: () => Promise<void>;
  /** Optimistic/local update without refetching */
  setData: (next: T | ((prev: T | undefined) => T)) => void;
}

/**
 * Fetch one resource from any backend.
 *
 *   const product = useResource<Product>('/api/products/' + id);
 *   const product = useResource(() => api.products.get(id));
 *   if (product.loading) …; product.data?.name
 */
export function useResource<T>(
  source: string | ResourceEndpoint<T> | ResourceFetcher<T>,
  options: UseResourceOptions<T> = {},
): UseResourceResult<T> {
  const [data, setDataState] = useState<T | undefined>(options.initialData);
  const [loading, setLoading] = useState(options.enabled !== false);
  const [error, setError] = useState<Error | null>(null);
  const [tick, setTick] = useState(0);
  const sourceRef = useRef(source);
  sourceRef.current = source;
  const onErrorRef = useRef(options.onError);
  onErrorRef.current = options.onError;
  const enabled = options.enabled !== false;
  // String/endpoint sources refetch when the URL changes; function
  // sources are read through the ref (call refetch() to re-run).
  const sourceKey =
    typeof source === 'string'
      ? source
      : typeof source === 'object'
        ? source.url
        : '';

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const current = sourceRef.current;
    const run = async (): Promise<T> => {
      if (typeof current === 'function') {
        return current({ signal: controller.signal });
      }
      const endpoint: ResourceEndpoint<T> =
        typeof current === 'string' ? { url: current } : current;
      const body = await adapterFetch(endpoint.url, {
        headers: await resolveAdapterHeaders(endpoint.headers),
        credentials: endpoint.credentials,
        signal: controller.signal,
      });
      if (endpoint.mapResponse) return endpoint.mapResponse(body);
      if (
        body &&
        typeof body === 'object' &&
        'data' in (body as Record<string, unknown>) &&
        Object.keys(body as Record<string, unknown>).length <= 2
      ) {
        return (body as { data: T }).data;
      }
      return body as T;
    };
    run()
      .then((next) => {
        if (controller.signal.aborted) return;
        setDataState(next);
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const failure = err instanceof Error ? err : new Error(String(err));
        setError(failure);
        onErrorRef.current?.(failure);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [enabled, sourceKey, tick]);

  const refetch = useCallback(async () => {
    setTick((value) => value + 1);
  }, []);
  const setData = useCallback(
    (next: T | ((prev: T | undefined) => T)) => {
      setDataState((prev) =>
        typeof next === 'function'
          ? (next as (prev: T | undefined) => T)(prev)
          : next,
      );
    },
    [],
  );
  return { data, loading, error, refetch, setData };
}

/* ------------------------------------------------------------------ */
/* useTableQuery                                                       */
/* ------------------------------------------------------------------ */

export interface UseTableQueryOptions<Row = Record<string, unknown>> {
  initialQuery?: Partial<TableQueryState>;
  enabled?: boolean;
  onError?: (error: Error) => void;
  onSuccess?: (
    result: TableDataResult<Row>,
    query: TableQueryState,
  ) => void;
}

export interface UseTableQueryResult<Row> {
  records: Row[];
  total: number;
  loading: boolean;
  error: Error | null;
  query: TableQueryState;
  /** Merge a partial query (resets to page 1 unless page is given) */
  setQuery: (patch: Partial<TableQueryState>) => void;
  refetch: () => void;
  /** Spread into <DataTable {...table.tableProps} columns={...} /> */
  tableProps: {
    records: Row[];
    totalRecords: number;
    isLoading: boolean;
    serverSide: true;
    /** Seeds DataTable's internal query to match this hook's. */
    initialQuery: TableQueryState;
    onQueryChange: (query: TableQueryState) => void;
  };
}

const DEFAULT_TABLE_QUERY: TableQueryState = {
  search: '',
  columnSearch: {},
  filters: {},
  sortDirection: 'asc',
  page: 1,
  perPage: 10,
};

/**
 * Headless server table: owns query state, fetches one page per
 * change (aborting stale requests), and hands DataTable a ready
 * props bundle. Use the DataTable `dataSource` prop instead when
 * you don't need the state outside the table.
 *
 *   const table = useTableQuery<Product>({ url: '/api/products' });
 *   <DataTable {...table.tableProps} columns={columns} searchable />
 */
export function useTableQuery<Row = Record<string, unknown>>(
  source: TableDataSource<Row> | TableDataEndpoint<Row>,
  options: UseTableQueryOptions<Row> = {},
): UseTableQueryResult<Row> {
  const [initialQuery] = useState<TableQueryState>(() => ({
    ...DEFAULT_TABLE_QUERY,
    ...options.initialQuery,
  }));
  const [query, setQueryState] = useState<TableQueryState>(initialQuery);
  const [records, setRecords] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(options.enabled !== false);
  const [error, setError] = useState<Error | null>(null);
  const [tick, setTick] = useState(0);
  const sourceRef = useRef(source);
  sourceRef.current = source;
  const onErrorRef = useRef(options.onError);
  onErrorRef.current = options.onError;
  const onSuccessRef = useRef(options.onSuccess);
  onSuccessRef.current = options.onSuccess;
  const enabled = options.enabled !== false;

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const current = sourceRef.current;
    const dataSource =
      typeof current === 'function' ? current : createTableDataSource(current);
    dataSource({ ...query, signal: controller.signal })
      .then((result: TableDataResult<Row> | Row[]) => {
        if (controller.signal.aborted) return;
        const rows = Array.isArray(result) ? result : result.records;
        const total = Array.isArray(result)
          ? rows.length
          : (result.total ?? rows.length);
        setRecords(rows);
        setTotal(total);
        setError(null);
        onSuccessRef.current?.({ records: rows, total }, query);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const failure = err instanceof Error ? err : new Error(String(err));
        setError(failure);
        onErrorRef.current?.(failure);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query, enabled, tick]);

  const setQuery = useCallback((patch: Partial<TableQueryState>) => {
    setQueryState((prev) => {
      const next = { ...prev, ...patch };
      // Changing anything but the page itself returns to page 1,
      // unless the caller explicitly set a page.
      if (patch.page === undefined) {
        const { page: _prevPage, ...prevRest } = prev;
        const { page: _nextPage, ...nextRest } = next;
        if (JSON.stringify(prevRest) !== JSON.stringify(nextRest)) {
          next.page = 1;
        }
      }
      return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
    });
  }, []);

  const onQueryChange = useCallback(
    (next: TableQueryState) => {
      setQueryState((prev) =>
        JSON.stringify(prev) === JSON.stringify(next) ? prev : next,
      );
    },
    [],
  );

  const refetch = useCallback(() => setTick((value) => value + 1), []);

  return {
    records,
    total,
    loading,
    error,
    query,
    setQuery,
    refetch,
    tableProps: {
      records,
      totalRecords: total,
      isLoading: loading,
      serverSide: true,
      initialQuery,
      onQueryChange,
    },
  };
}

/* ------------------------------------------------------------------ */
/* useForm                                                             */
/* ------------------------------------------------------------------ */

export type FormErrors = Record<string, string[]>;

export interface UseFormOptions<TValues extends Record<string, unknown>> {
  initialValues: TValues;
  /** Handler or endpoint, same contract as <Form submit/endpoint> */
  submit?: FormSubmitAdapter;
  endpoint?: string | FormSubmitEndpoint;
  /** Transform values before submit (rename/strip/nest) */
  mapData?: (values: TValues) => Record<string, unknown>;
  /** Client validation; return field errors to block submit */
  validate?: (
    values: TValues,
  ) => FormErrors | null | Promise<FormErrors | null>;
  onSuccess?: (result: unknown, values: TValues) => void;
  onError?: (error: Error, values: TValues) => void;
}

export interface UseFormResult<TValues extends Record<string, unknown>> {
  values: TValues;
  setValue: <K extends keyof TValues>(name: K, value: TValues[K]) => void;
  setValues: (next: TValues | ((prev: TValues) => TValues)) => void;
  errors: FormErrors;
  setErrors: (errors: FormErrors) => void;
  submitting: boolean;
  submitError: Error | null;
  dirty: boolean;
  /** Attach to a plain <form onSubmit={form.handleSubmit}> */
  handleSubmit: (event?: FormEvent) => Promise<boolean>;
  reset: (values?: TValues) => void;
  /** Spread into <Schema {...form.schemaProps}> */
  schemaProps: {
    state: Record<string, unknown>;
    onStateChange: (next: Record<string, unknown>) => void;
    errors: FormErrors;
  };
  /** Spread into <Form {...form.formProps}> (inside the Schema) */
  formProps: {
    submit: (ctx: { data: Record<string, unknown> }) => Promise<unknown>;
    onSubmitError: (error: Error) => void;
  };
}

/**
 * Headless form state + submit pipeline: values, dirty tracking,
 * client validation, endpoint/handler submit, and server
 * validation errors mapped back onto fields.
 *
 *   const form = useForm({ initialValues: { name: '' },
 *     endpoint: { url: '/api/products', method: 'POST' } });
 *   <Schema {...form.schemaProps}>
 *     <Form {...form.formProps}>
 *       <TextInput name="name" label="Name" />
 *       <Button type="submit" disabled={form.submitting}>Save</Button>
 *     </Form>
 *   </Schema>
 */
export function useForm<TValues extends Record<string, unknown>>(
  options: UseFormOptions<TValues>,
): UseFormResult<TValues> {
  const [values, setValuesState] = useState<TValues>(options.initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<Error | null>(null);
  const initialRef = useRef(options.initialValues);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const valuesRef = useRef(values);
  valuesRef.current = values;
  const submitErrorRef = useRef<Error | null>(null);

  const setValues = useCallback(
    (next: TValues | ((prev: TValues) => TValues)) => {
      setValuesState((prev) =>
        typeof next === 'function'
          ? (next as (prev: TValues) => TValues)(prev)
          : next,
      );
    },
    [],
  );
  const setValue = useCallback(
    <K extends keyof TValues>(name: K, value: TValues[K]) => {
      setValuesState((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => {
        if (!prev[String(name)]) return prev;
        const next = { ...prev };
        delete next[String(name)];
        return next;
      });
    },
    [],
  );

  const runSubmit = useCallback(
    async (current: TValues): Promise<unknown> => {
      const opts = optionsRef.current;
      if (opts.validate) {
        const validation = await opts.validate(current);
        if (validation && Object.keys(validation).length > 0) {
          setErrors(validation);
          throw new AdapterHttpError(422, { errors: validation });
        }
      }
      const adapter: FormSubmitAdapter | undefined =
        opts.endpoint !== undefined
          ? typeof opts.endpoint === 'string'
            ? { url: opts.endpoint }
            : opts.endpoint
          : opts.submit;
      const data = opts.mapData
        ? opts.mapData(current)
        : (current as Record<string, unknown>);
      if (!adapter) return data;
      if (typeof adapter === 'function') {
        return adapter({
          data,
          event: undefined as unknown as FormEvent<HTMLFormElement>,
        });
      }
      return adapterFetch(adapter.url, {
        method: adapter.method ?? 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(await resolveAdapterHeaders(adapter.headers)),
        },
        credentials: adapter.credentials,
        body: JSON.stringify(adapter.mapData ? adapter.mapData(data) : data),
      });
    },
    [],
  );

  const handleSubmit = useCallback(
    async (event?: FormEvent): Promise<boolean> => {
      event?.preventDefault();
      if (submitting) return false;
      const current = valuesRef.current;
      setSubmitting(true);
      setSubmitError(null);
      setErrors({});
      try {
        const result = await runSubmit(current);
        optionsRef.current.onSuccess?.(result, current);
        return true;
      } catch (err) {
        const failure = err instanceof Error ? err : new Error(String(err));
        const body =
          failure instanceof AdapterHttpError
            ? failure.body
            : (failure as { body?: unknown }).body;
        const opts = optionsRef.current;
        const endpoint =
          opts.endpoint && typeof opts.endpoint !== 'string'
            ? opts.endpoint
            : undefined;
        const fieldErrors = endpoint?.mapErrors
          ? endpoint.mapErrors(body)
          : mapValidationErrors(body);
        if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
        setSubmitError(failure);
        submitErrorRef.current = failure;
        opts.onError?.(failure, current);
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [runSubmit, submitting],
  );

  const reset = useCallback((next?: TValues) => {
    const target = next ?? initialRef.current;
    initialRef.current = target;
    setValuesState(target);
    setErrors({});
    setSubmitError(null);
  }, []);

  const dirty = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(initialRef.current),
    [values],
  );

  return {
    values,
    setValue,
    setValues,
    errors,
    setErrors,
    submitting,
    submitError,
    dirty,
    handleSubmit,
    reset,
    schemaProps: {
      state: values as Record<string, unknown>,
      onStateChange: (next) => setValuesState(next as TValues),
      errors,
    },
    formProps: {
      // <Form> drives submitting/errors UI; route through the same
      // pipeline and rethrow so Form maps field errors too.
      submit: async () => {
        const ok = await handleSubmit();
        if (!ok) {
          throw submitErrorRef.current ?? new Error('Submit failed');
        }
        return undefined;
      },
      onSubmitError: () => {},
    },
  };

}

/* ------------------------------------------------------------------ */
/* useUpload                                                           */
/* ------------------------------------------------------------------ */

export interface UseUploadOptions {
  /** Endpoint object or handler — same contract as FileUpload.
   *  A resumable source (chunked/tus endpoints or adapter) opts
   *  into resumable upload by itself. */
  upload?: FileUploadAdapter | ResumableUploadSource;
  /** Resumable chunked upload config (see FileUpload `resumable`) */
  resumable?: ResumableUploadProp;
  onResumableProgress?: (
    progress: ResumableUploadProgress,
    file: File,
  ) => void;
  onResumableStatusChange?: (
    status: ResumableUploadStatus,
    snapshot: ResumableUploadSnapshot,
    file: File,
  ) => void;
  onUpload?: (ctx: {
    file: File;
    fieldName: string;
    onProgress: (loaded: number, total: number) => void;
    signal: AbortSignal;
  }) => Promise<FileUploadResult | string | void>;
  onDelete?: FileDeleteHandler<UploadedFileItem>;
  multiple?: boolean;
  initialFiles?: UploadedFileItem[];
  fieldName?: string;
  onError?: (error: Error, file: File | UploadedFileItem) => void;
  onChange?: (files: UploadedFileItem[]) => void;
}

export interface UseUploadResult {
  files: UploadedFileItem[];
  /** Stored paths/ids ready to persist with your record */
  paths: string[];
  uploading: boolean;
  error: Error | null;
  /** Spread into <FileUpload {...upload.uploadProps} label="…" /> */
  uploadProps: {
    value: UploadedFileItem | UploadedFileItem[] | null;
    onChange: (value: UploadedFileItem | UploadedFileItem[] | null) => void;
    upload?: FileUploadAdapter | ResumableUploadSource;
    resumable?: ResumableUploadProp;
    onResumableProgress?: UseUploadOptions['onResumableProgress'];
    onResumableStatusChange?: UseUploadOptions['onResumableStatusChange'];
    onDelete?: FileDeleteHandler<UploadedFileItem>;
    onUploadError: (error: Error, file: File | UploadedFileItem) => void;
    multiple: boolean;
  };
  /** Pause an in-flight imperative resumable upload by item id */
  pauseUpload: (id: string) => void;
  /** Resume (paused) or retry (failed) an imperative upload */
  resumeUpload: (id: string) => Promise<UploadedFileItem | undefined>;
  /** Cancel an imperative resumable upload (server abort) */
  cancelUpload: (id: string) => Promise<void>;
  /** Imperative upload without the FileUpload UI */
  uploadFile: (file: File) => Promise<UploadedFileItem>;
  /** Remove an item (deletes server-side when a delete adapter is set) */
  remove: (item: UploadedFileItem) => Promise<void>;
  clear: () => void;
  setFiles: (files: UploadedFileItem[]) => void;
}

/**
 * Upload state + transport for FileUpload (or standalone).
 *
 *   const avatar = useUpload({
 *     upload: { url: '/api/uploads', fieldName: 'image',
 *               deleteUrl: '/api/uploads/{id}' },
 *   });
 *   <FileUpload name="avatar" label="Avatar" image avatar
 *     {...avatar.uploadProps} />
 *   // on save: persist avatar.paths[0]
 */
export function useUpload(options: UseUploadOptions = {}): UseUploadResult {
  const [files, setFilesState] = useState<UploadedFileItem[]>(
    options.initialFiles ?? [],
  );
  const [error, setError] = useState<Error | null>(null);
  const [imperativeUploading, setImperativeUploading] = useState(0);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const multiple = Boolean(options.multiple);
  /** Imperative resumable controllers by placeholder item id. */
  const resumableRef = useRef(
    new Map<
      string,
      { controller: ResumableUploadController; file: File; placeholder: UploadedFileItem }
    >(),
  );

  const setFiles = useCallback((next: UploadedFileItem[]) => {
    setFilesState(next);
    optionsRef.current.onChange?.(next);
  }, []);

  const onChange = useCallback(
    (value: UploadedFileItem | UploadedFileItem[] | null) => {
      setFiles(Array.isArray(value) ? value : value ? [value] : []);
    },
    [setFiles],
  );

  const onUploadError = useCallback(
    (failure: Error, file: File | UploadedFileItem) => {
      setError(failure);
      optionsRef.current.onError?.(failure, file);
    },
    [],
  );

  const deleteStored = useCallback(async (item: UploadedFileItem) => {
    const opts = optionsRef.current;
    if (opts.onDelete) {
      await opts.onDelete(item);
      return;
    }
    const adapter = opts.upload;
    if (
      adapter &&
      typeof adapter !== 'function' &&
      'deleteUrl' in adapter &&
      adapter.deleteUrl
    ) {
      const url =
        typeof adapter.deleteUrl === 'function'
          ? adapter.deleteUrl(item)
          : fillUrlTemplate(adapter.deleteUrl, {
              id: item.id,
              path: item.path ?? item.id,
            });
      await adapterFetch(url, {
        method: adapter.deleteMethod ?? 'DELETE',
        headers: await resolveAdapterHeaders(
          'headers' in adapter ? adapter.headers : undefined,
        ),
        credentials:
          'credentials' in adapter ? adapter.credentials : undefined,
      });
    }
  }, []);

  const uploadFile = useCallback(
    async (file: File): Promise<UploadedFileItem> => {
      const opts = optionsRef.current;
      const fieldName = opts.fieldName ?? 'file';
      const placeholder: UploadedFileItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        progress: 0,
      };
      setFilesState((prev) => (multiple ? [...prev, placeholder] : [placeholder]));
      setImperativeUploading((count) => count + 1);
      setError(null);
      try {
        const ctx = {
          file,
          fieldName,
          onProgress: (loaded: number, total: number) => {
            const progress = total ? Math.round((loaded / total) * 100) : 0;
            setFilesState((prev) =>
              prev.map((item) =>
                item.id === placeholder.id ? { ...item, progress } : item,
              ),
            );
          },
          signal: new AbortController().signal,
        };
        const resumableResolved = opts.onUpload
          ? null
          : resolveResumableUpload(opts.upload, opts.resumable);
        const result = opts.onUpload
          ? await opts.onUpload(ctx)
          : resumableResolved
            ? await (() => {
                const controller = createResumableUpload(
                  file,
                  resumableResolved.source,
                  {
                    ...resumableResolved.options,
                    fieldName:
                      resumableResolved.options.fieldName ?? fieldName,
                    onProgress: (resumableProgress) => {
                      ctx.onProgress(
                        resumableProgress.loaded,
                        Math.max(resumableProgress.total, 1),
                      );
                      optionsRef.current.onResumableProgress?.(
                        resumableProgress,
                        file,
                      );
                    },
                    onStatusChange: (status, snapshot) =>
                      optionsRef.current.onResumableStatusChange?.(
                        status,
                        snapshot,
                        file,
                      ),
                  },
                );
                placeholder.uploadKey = controller.uploadKey;
                resumableRef.current.set(placeholder.id, {
                  controller,
                  file,
                  placeholder,
                });
                return controller.start();
              })()
            : opts.upload
              ? typeof opts.upload === 'function'
                ? await opts.upload(ctx)
                : await uploadFileToEndpoint(
                    opts.upload as Parameters<typeof uploadFileToEndpoint>[0],
                    ctx,
                  )
              : undefined;
        const mapped: FileUploadResult =
          typeof result === 'string' ? { path: result, id: result } : (result ?? {});
        const stored: UploadedFileItem = {
          ...placeholder,
          ...(mapped.id !== undefined && { id: String(mapped.id) }),
          ...(mapped.path && { path: mapped.path }),
          ...(mapped.url && { url: mapped.url }),
          ...(mapped.name && { name: mapped.name }),
          ...(mapped.size !== undefined && { size: mapped.size }),
          ...(mapped.type && { type: mapped.type }),
          ...(mapped.meta && { meta: mapped.meta }),
          ...(mapped.uploadKey && { uploadKey: mapped.uploadKey }),
          ...(mapped.sessionId && { sessionId: mapped.sessionId }),
          ...(mapped.checksum && { checksum: mapped.checksum }),
          progress: 100,
        };
        setFilesState((prev) => {
          const next = prev.map((item) =>
            item.id === placeholder.id ? stored : item,
          );
          optionsRef.current.onChange?.(next);
          return next;
        });
        return stored;
      } catch (err) {
        const failure = err instanceof Error ? err : new Error(String(err));
        const resumableEntry = resumableRef.current.get(placeholder.id);
        if (failure instanceof ResumableUploadCancelledError) {
          resumableRef.current.delete(placeholder.id);
          setFilesState((prev) =>
            prev.filter((item) => item.id !== placeholder.id),
          );
          throw failure;
        }
        if (resumableEntry) {
          // Keep the item so resumeUpload() can retry from the
          // persisted server offset.
          setFilesState((prev) =>
            prev.map((item) =>
              item.id === placeholder.id
                ? {
                    ...item,
                    progress: Math.round(
                      resumableEntry.controller.progress.percent,
                    ),
                    sessionId: resumableEntry.controller.sessionId,
                  }
                : item,
            ),
          );
        } else {
          setFilesState((prev) =>
            prev.filter((item) => item.id !== placeholder.id),
          );
        }
        onUploadError(failure, file);
        throw failure;
      } finally {
        setImperativeUploading((count) => Math.max(0, count - 1));
      }
    },
    [multiple, onUploadError],
  );

  const pauseUpload = useCallback((id: string) => {
    resumableRef.current.get(id)?.controller.pause();
  }, []);

  const resumeUpload = useCallback(
    async (id: string): Promise<UploadedFileItem | undefined> => {
      const entry = resumableRef.current.get(id);
      if (!entry) return undefined;
      if (entry.controller.status === 'paused') {
        // The original uploadFile() promise is still pending and
        // will settle the item; just unpause.
        void entry.controller.resume().catch(() => undefined);
        return undefined;
      }
      setImperativeUploading((count) => count + 1);
      setError(null);
      try {
        const mapped = await entry.controller.retry();
        const stored: UploadedFileItem = {
          ...entry.placeholder,
          ...(mapped.id !== undefined && { id: String(mapped.id) }),
          ...(mapped.path && { path: mapped.path }),
          ...(mapped.url && { url: mapped.url }),
          ...(mapped.name && { name: mapped.name }),
          ...(mapped.size !== undefined && { size: mapped.size }),
          ...(mapped.type && { type: mapped.type }),
          ...(mapped.meta && { meta: mapped.meta }),
          uploadKey: mapped.uploadKey,
          sessionId: mapped.sessionId,
          checksum: mapped.checksum,
          progress: 100,
        };
        setFilesState((prev) => {
          const next = prev.map((item) =>
            item.id === entry.placeholder.id ? stored : item,
          );
          optionsRef.current.onChange?.(next);
          return next;
        });
        return stored;
      } catch (err) {
        const failure = err instanceof Error ? err : new Error(String(err));
        if (!(failure instanceof ResumableUploadCancelledError)) {
          onUploadError(failure, entry.file);
        }
        throw failure;
      } finally {
        setImperativeUploading((count) => Math.max(0, count - 1));
      }
    },
    [onUploadError],
  );

  const cancelUpload = useCallback(async (id: string) => {
    const entry = resumableRef.current.get(id);
    if (!entry) return;
    await entry.controller.cancel();
    resumableRef.current.delete(id);
    setFilesState((prev) => {
      const next = prev.filter((item) => item.id !== id);
      optionsRef.current.onChange?.(next);
      return next;
    });
  }, []);

  const remove = useCallback(
    async (item: UploadedFileItem) => {
      setFilesState((prev) => {
        const next = prev.filter((candidate) => candidate.id !== item.id);
        optionsRef.current.onChange?.(next);
        return next;
      });
      try {
        await deleteStored(item);
      } catch (err) {
        const failure = err instanceof Error ? err : new Error(String(err));
        onUploadError(failure, item);
        throw failure;
      }
    },
    [deleteStored, onUploadError],
  );

  const clear = useCallback(() => setFiles([]), [setFiles]);

  return {
    files,
    paths: files.map((file) => file.path ?? file.id),
    uploading:
      imperativeUploading > 0 ||
      files.some(
        (file) => file.progress !== undefined && file.progress < 100,
      ),
    error,
    uploadProps: {
      value: multiple ? files : (files[0] ?? null),
      onChange,
      upload: options.onUpload ?? options.upload,
      resumable: options.resumable,
      onResumableProgress: options.onResumableProgress,
      onResumableStatusChange: options.onResumableStatusChange,
      onDelete: options.onDelete,
      onUploadError,
      multiple,
    },
    uploadFile,
    pauseUpload,
    resumeUpload,
    cancelUpload,
    remove,
    clear,
    setFiles,
  };
}


/* ------------------------------------------------------------------ */
/* useResumableUpload                                                  */
/* ------------------------------------------------------------------ */

export interface UseResumableUploadOptions extends ResumableUploadOptions {
  /** Chunked/tus endpoint or custom adapter (init/chunk/status/
   *  complete/abort). A plain `{ url }` endpoint derives the
   *  chunked endpoints under it. */
  source?: ResumableUploadSource | FileUploadAdapter;
  endpoint?: ResumableUploadSource | FileUploadAdapter;
  adapter?: ResumableUploadSource;
  upload?: ResumableUploadSource | FileUploadAdapter;
  onComplete?: (result: ResumableUploadResult, file: File) => void;
  onError?: (error: Error, file: File) => void;
}

export interface ResumableUploadEntry {
  /** Local entry id (stable across pause/retry of this entry) */
  id: string;
  file: File;
  snapshot: ResumableUploadSnapshot;
  result?: ResumableUploadResult;
  error?: Error;
}

export interface UseResumableUploadResult {
  uploads: ResumableUploadEntry[];
  uploading: boolean;
  /** Sessions persisted by interrupted uploads (previous load) */
  persistedSessions: ResumableUploadSession[];
  refreshPersistedSessions: () => Promise<void>;
  discardPersistedSession: (uploadKey: string) => Promise<void>;
  /** Start a resumable upload; resolves with the stored result.
   *  The entry stays in `uploads` on failure for retry(id). */
  upload: (file: File) => Promise<ResumableUploadResult>;
  pause: (id: string) => void;
  resume: (id: string) => Promise<ResumableUploadResult | undefined>;
  retry: (id: string) => Promise<ResumableUploadResult | undefined>;
  cancel: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  clearCompleted: () => void;
  /** Spread into <FileUpload {...resumable.uploadProps} /> to use
   *  the same backend through the component (its own controls
   *  render there; this hook's entries track imperative uploads). */
  uploadProps: {
    upload?: ResumableUploadSource | FileUploadAdapter;
    resumable: ResumableUploadProp;
  };
}

/**
 * Headless resumable chunked upload: persisted sessions, resume
 * after interruption/reload, progress, pause/resume/cancel/retry
 * and optional SHA-256 checksum, over chunked endpoints, tus, or
 * a custom init/chunk/status/complete/abort adapter.
 *
 *   const uploads = useResumableUpload({
 *     endpoint: { protocol: 'tus', endpoint: '/api/files' },
 *     chunkSize: 5 * 1024 * 1024, checksum: true,
 *   });
 *   await uploads.upload(file);
 *   uploads.uploads.map(u => u.snapshot.progress.percent)
 */
export function useResumableUpload(
  options: UseResumableUploadOptions = {},
): UseResumableUploadResult {
  const [uploads, setUploads] = useState<ResumableUploadEntry[]>([]);
  const [persistedSessions, setPersistedSessions] = useState<
    ResumableUploadSession[]
  >([]);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const controllersRef = useRef(new Map<string, ResumableUploadController>());
  const counterRef = useRef(0);

  const resolveSource = useCallback(() => {
    const opts = optionsRef.current;
    const candidate = opts.source ?? opts.adapter ?? opts.endpoint ?? opts.upload;
    const resolved = resolveResumableUpload(candidate, true);
    if (!resolved) {
      throw new Error(
        'useResumableUpload needs a source/endpoint/adapter (chunked, tus, or custom).',
      );
    }
    const {
      source: _source,
      endpoint: _endpoint,
      adapter: _adapter,
      upload: _upload,
      onComplete: _onComplete,
      onError: _onError,
      ...rest
    } = opts;
    return { source: resolved.source, options: { ...resolved.options, ...rest } };
  }, []);

  const refreshPersistedSessions = useCallback(async () => {
    try {
      const { source, options: resolvedOptions } = resolveSource();
      const sourceOptions = source as ResumableUploadOptions;
      setPersistedSessions(
        await listPersistedResumableUploads(
          resolvedOptions.storage ?? sourceOptions.storage,
          resolvedOptions.storageKeyPrefix ??
            sourceOptions.storageKeyPrefix,
        ),
      );
    } catch {
      setPersistedSessions([]);
    }
  }, [resolveSource]);

  useEffect(() => {
    void refreshPersistedSessions();
  }, [refreshPersistedSessions]);

  // Unmount detaches controllers; persisted sessions resume on
  // the next mount when the same file is selected again.
  useEffect(
    () => () => {
      controllersRef.current.forEach((controller) => controller.detach());
    },
    [],
  );

  const upsert = useCallback(
    (id: string, patch: Partial<ResumableUploadEntry>) => {
      setUploads((prev) =>
        prev.map((entry) =>
          entry.id === id ? { ...entry, ...patch } : entry,
        ),
      );
    },
    [],
  );

  const settle = useCallback(
    async (
      id: string,
      file: File,
      promise: Promise<ResumableUploadResult>,
    ): Promise<ResumableUploadResult> => {
      try {
        const result = await promise;
        const controller = controllersRef.current.get(id);
        upsert(id, {
          result,
          error: undefined,
          snapshot: controller?.snapshot() as ResumableUploadSnapshot,
        });
        optionsRef.current.onComplete?.(result, file);
        void refreshPersistedSessions();
        return result;
      } catch (err) {
        const failure = err instanceof Error ? err : new Error(String(err));
        const controller = controllersRef.current.get(id);
        upsert(id, {
          error: failure,
          snapshot: controller?.snapshot() as ResumableUploadSnapshot,
        });
        if (!(failure instanceof ResumableUploadCancelledError)) {
          optionsRef.current.onError?.(failure, file);
        }
        void refreshPersistedSessions();
        throw failure;
      }
    },
    [refreshPersistedSessions, upsert],
  );

  const upload = useCallback(
    async (file: File): Promise<ResumableUploadResult> => {
      const { source, options: resolvedOptions } = resolveSource();
      counterRef.current += 1;
      const id = `resumable-${counterRef.current}`;
      const controller = createResumableUpload(file, source, {
        ...resolvedOptions,
        onProgress: (progress) => {
          resolvedOptions.onProgress?.(progress);
          upsert(id, { snapshot: controller.snapshot() });
        },
        onStatusChange: (status, snapshot) => {
          resolvedOptions.onStatusChange?.(status, snapshot);
          upsert(id, { snapshot });
        },
      });
      controllersRef.current.set(id, controller);
      setUploads((prev) => [
        ...prev,
        { id, file, snapshot: controller.snapshot() },
      ]);
      return settle(id, file, controller.start());
    },
    [resolveSource, settle, upsert],
  );

  const entryFile = useCallback(
    (id: string) => uploads.find((entry) => entry.id === id)?.file,
    [uploads],
  );

  const pause = useCallback((id: string) => {
    controllersRef.current.get(id)?.pause();
  }, []);

  const resume = useCallback(
    async (id: string) => {
      const controller = controllersRef.current.get(id);
      const file = entryFile(id);
      if (!controller || !file) return undefined;
      if (controller.status === 'paused') {
        void controller.resume().catch(() => undefined);
        return undefined;
      }
      return settle(id, file, controller.resume());
    },
    [entryFile, settle],
  );

  const retry = useCallback(
    async (id: string) => {
      const controller = controllersRef.current.get(id);
      const file = entryFile(id);
      if (!controller || !file) return undefined;
      if (controller.status === 'paused') {
        void controller.resume().catch(() => undefined);
        return undefined;
      }
      return settle(id, file, controller.retry());
    },
    [entryFile, settle],
  );

  const cancel = useCallback(
    async (id: string) => {
      const controller = controllersRef.current.get(id);
      if (!controller) return;
      await controller.cancel();
      upsert(id, { snapshot: controller.snapshot() });
      void refreshPersistedSessions();
    },
    [refreshPersistedSessions, upsert],
  );

  const remove = useCallback(
    async (id: string) => {
      const controller = controllersRef.current.get(id);
      if (
        controller &&
        controller.status !== 'completed' &&
        controller.status !== 'cancelled'
      ) {
        await controller.cancel();
      }
      controllersRef.current.delete(id);
      setUploads((prev) => prev.filter((entry) => entry.id !== id));
      void refreshPersistedSessions();
    },
    [refreshPersistedSessions],
  );

  const clearCompleted = useCallback(() => {
    setUploads((prev) =>
      prev.filter((entry) => {
        const done =
          entry.snapshot.status === 'completed' ||
          entry.snapshot.status === 'cancelled';
        if (done) controllersRef.current.delete(entry.id);
        return !done;
      }),
    );
  }, []);

  const discardPersistedSession = useCallback(
    async (uploadKey: string) => {
      const { source, options: resolvedOptions } = resolveSource();
      const sourceOptions = source as ResumableUploadOptions;
      await discardPersistedResumableUpload(
        uploadKey,
        resolvedOptions.storage ?? sourceOptions.storage,
        resolvedOptions.storageKeyPrefix ??
          sourceOptions.storageKeyPrefix,
      );
      await refreshPersistedSessions();
    },
    [refreshPersistedSessions, resolveSource],
  );

  const candidate =
    options.source ?? options.adapter ?? options.endpoint ?? options.upload;

  return {
    uploads,
    uploading: uploads.some((entry) =>
      ['initializing', 'uploading', 'completing'].includes(
        entry.snapshot.status,
      ),
    ),
    persistedSessions,
    refreshPersistedSessions,
    discardPersistedSession,
    upload,
    pause,
    resume,
    retry,
    cancel,
    remove,
    clearCompleted,
    uploadProps: {
      upload: candidate,
      resumable: {
        chunkSize: options.chunkSize,
        checksum: options.checksum,
        persist: options.persist,
        storage: options.storage,
        storageKeyPrefix: options.storageKeyPrefix,
        uploadKey: options.uploadKey,
        maxChunkRetries: options.maxChunkRetries,
        retryDelayMs: options.retryDelayMs,
        transport: options.transport,
        fetch: options.fetch,
        fieldName: options.fieldName,
      },
    },
  };
}

/* ------------------------------------------------------------------ */
/* useAsyncOptions                                                     */
/* ------------------------------------------------------------------ */

export interface UseAsyncOptionsResult {
  options: readonly FieldOptionsEntry[];
  loading: boolean;
  error: Error | null;
  search: string;
  setSearch: (query: string) => void;
  /** Pass to <Select loadOptions={...} searchable /> */
  loadOptions: AdapterOptionsLoader;
  refetch: () => void;
}

/**
 * Async select options with search state, for when the options are
 * also needed outside the Select (counts, summaries, preloading).
 * For the common case, Select's own loadOptions/optionsEndpoint
 * props need no hook.
 */
export function useAsyncOptions(
  source: string | SelectOptionsEndpoint | AdapterOptionsLoader,
  options: { debounceMs?: number; enabled?: boolean } = {},
): UseAsyncOptionsResult {
  const [entries, setEntries] = useState<readonly FieldOptionsEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [search, setSearch] = useState('');
  const [tick, setTick] = useState(0);
  const sourceRef = useRef(source);
  sourceRef.current = source;
  const debounceMs = options.debounceMs ?? 300;
  const enabled = options.enabled !== false;

  const loadOptions = useCallback<AdapterOptionsLoader>(async (query) => {
    const current = sourceRef.current;
    const loader =
      typeof current === 'function'
        ? current
        : createSelectOptionsLoader(
            typeof current === 'string' ? { url: current } : current,
          );
    return loader(query);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(
      () => {
        loadOptions(search)
          .then((loaded) => {
            if (cancelled) return;
            setEntries(loaded);
            setError(null);
          })
          .catch((err: unknown) => {
            if (cancelled) return;
            setError(err instanceof Error ? err : new Error(String(err)));
          })
          .finally(() => {
            if (!cancelled) setLoading(false);
          });
      },
      search ? debounceMs : 0,
    );
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [search, enabled, debounceMs, loadOptions, tick]);

  return {
    options: entries,
    loading,
    error,
    search,
    setSearch,
    loadOptions,
    refetch: () => setTick((value) => value + 1),
  };
}
