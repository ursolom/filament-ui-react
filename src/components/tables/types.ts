/**
 * Tables system — TABLE-001 (overview) shared contracts
 *
 * Spec: 03-components/tables/TABLE_OVERVIEW.md §10 (React translation),
 * table-columns/* (TABLE-COLUMN-001..018), table-filters/*
 * (TABLE-FILTER-001..007), tables/grouping.md (TABLE-002),
 * tables/summarizers.md (TABLE-003), tables/column-manager.md (TABLE-004).
 *
 * One controlled DataTable driven by definition objects. Client-side query
 * pipeline mirrors the original order (TABLE-001 §8): filters → search →
 * grouping → sort → pagination → summaries. Definitions are data; cell and
 * filter renderers live in columns.tsx / filters.tsx.
 */

import type { ReactNode } from 'react';
import {
  adapterFetch,
  appendQueryParams,
  resolveAdapterHeaders,
  type AdapterHeaders,
} from '../../adapters';
import type { ActionDef, ActionGroupDef } from '../actions/types';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';

export type RowId = string | number;
export type SortDirection = 'asc' | 'desc';
export type Alignment = 'start' | 'center' | 'end';

/** Resolve a dotted path (`author.name`) against a record. */
export function getPathValue(record: unknown, path: string): unknown {
  let current: unknown = record;
  for (const part of path.split('.')) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export interface ColumnContext<Row> {
  record: Row;
  value: unknown;
  /** Persist an inline-editable cell change (checkbox/select/text-input/toggle). */
  onUpdate?: (value: unknown) => void;
  disabled?: boolean;
}

export type ColumnKind =
  | 'text' // TABLE-COLUMN-001
  | 'badge' // TABLE-COLUMN-002 (deprecated alias of text badge)
  | 'boolean' // TABLE-COLUMN-003 (deprecated alias of icon boolean)
  | 'checkbox' // TABLE-COLUMN-004
  | 'color' // TABLE-COLUMN-005
  | 'icon' // TABLE-COLUMN-006
  | 'image' // TABLE-COLUMN-007
  | 'select' // TABLE-COLUMN-008
  | 'tags' // TABLE-COLUMN-009
  | 'text-input' // TABLE-COLUMN-010
  | 'toggle' // TABLE-COLUMN-011
  | 'view' // TABLE-COLUMN-012
  | 'column-group' // TABLE-COLUMN-013
  | 'layout-grid' // TABLE-COLUMN-014
  | 'layout-panel' // TABLE-COLUMN-015
  | 'layout-split' // TABLE-COLUMN-016
  | 'layout-stack' // TABLE-COLUMN-017
  | 'layout-view'; // TABLE-COLUMN-018

export interface ColumnDef<Row = Record<string, unknown>> {
  /** State path, e.g. `name` or `author.name`. Layout defs may omit meaning. */
  name: string;
  kind?: ColumnKind; // default 'text'
  label?: string;
  /** Header tooltip / description under label where documented. */
  description?: string;
  sortable?: boolean;
  searchable?: boolean;
  /** Per-column search input row (TABLE-001 §8 individual search). */
  individuallySearchable?: boolean;
  toggleable?: boolean;
  /** Initially hidden when toggleable (column manager). */
  toggledHiddenByDefault?: boolean;
  alignment?: Alignment;
  width?: string;
  wrap?: boolean;
  lineClamp?: number;
  placeholder?: string;
  /** Custom state resolver; defaults to getPathValue(record, name). */
  getState?: (record: Row) => unknown;
  formatState?: (value: unknown, record: Row) => ReactNode;
  /** Description above/below cell content (text column). */
  descriptionAbove?: (record: Row) => ReactNode;
  descriptionBelow?: (record: Row) => ReactNode;
  icon?: IconName | ((value: unknown, record: Row) => IconName | undefined);
  iconColor?: FilamentColor | ((value: unknown, record: Row) => FilamentColor | undefined);
  color?: FilamentColor | ((value: unknown, record: Row) => FilamentColor | undefined);
  /** TextColumn weight() — e.g. Authors name is medium. */
  weight?: 'thin' | 'extralight' | 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold' | 'black';
  badge?: boolean;
  /** text: numeric/money/date formatting shortcuts per spec. */
  numeric?: boolean;
  money?: string; // currency code
  date?: boolean;
  dateTime?: boolean;
  since?: boolean;
  limit?: number;
  words?: number;
  copyable?: boolean;
  url?: (record: Row) => string | undefined;
  openUrlInNewTab?: boolean;
  /** badge/tags: value → label/color maps. */
  options?: Record<string, string>;
  /** select column options. */
  selectOptions?: { value: string; label: string }[];
  /** image column. */
  circular?: boolean;
  square?: boolean;
  imageSize?: number;
  stacked?: boolean;
  overlap?: number;
  ring?: number;
  limitImages?: number;
  defaultImageUrl?: string;
  /** boolean/icon column truthy/falsy icons. */
  trueIcon?: IconName;
  falseIcon?: IconName;
  trueColor?: FilamentColor;
  falseColor?: FilamentColor;
  boolean?: boolean;
  /** Inline editable columns. */
  disabled?: boolean | ((record: Row) => boolean);
  onUpdate?: (record: Row, value: unknown) => void;
  inputType?: string;
  /** Layout columns (grid/panel/split/stack/view) + column-group children. */
  columns?: ColumnDef<Row>[];
  /** layout-grid column count / layout-split widths. */
  gridColumns?: number;
  collapsible?: boolean;
  collapsedByDefault?: boolean;
  /** view / layout-view custom renderer. */
  render?: (ctx: ColumnContext<Row>) => ReactNode;
  /** Summaries attached to this column (TABLE-003). */
  summaries?: SummarizerDef<Row>[];
  extraAttributes?: Record<string, string>;
}

export interface SummarizerDef<Row = Record<string, unknown>> {
  kind: 'sum' | 'average' | 'count' | 'range' | 'values' | 'custom';
  label?: string;
  /** 'page' summarizes visible page, 'all' the filtered set (TABLE-003). */
  scope?: 'page' | 'all';
  money?: string;
  numeric?: boolean;
  prefix?: string;
  suffix?: string;
  calculate?: (records: Row[]) => ReactNode;
}

export interface GroupDef<Row = Record<string, unknown>> {
  name: string; // state path
  label?: string;
  collapsible?: boolean;
  collapsedByDefault?: boolean;
  /** Group value resolver for relation/date groups (e.g. project.name,
   *  date-grouped created_at); defaults to the record path `name`. */
  getValue?: (record: Row) => unknown;
  /** Group title resolver; defaults to the group value. */
  getTitle?: (value: unknown, records: Row[]) => ReactNode;
  getDescription?: (value: unknown, records: Row[]) => ReactNode;
}

export type FilterValue = unknown;
export type FilterState = Record<string, FilterValue>;

export interface FilterIndicator {
  label: string;
  /** Removing clears this filter (or one value of it). */
  onRemove: () => void;
}

export interface FilterDef<Row = Record<string, unknown>> {
  name: string;
  kind?:
    | 'filter' // TABLE-FILTER-001 (custom form schema)
    | 'select' // TABLE-FILTER-002
    | 'multi-select' // TABLE-FILTER-003
    | 'ternary' // TABLE-FILTER-004
    | 'trashed' // TABLE-FILTER-005
    | 'query-builder'; // TABLE-FILTER-006
  label?: string;
  /** Attribute path filtered on; defaults to name. */
  attribute?: string;
  options?: { value: string; label: string }[];
  multiple?: boolean;
  searchable?: boolean;
  placeholder?: string;
  /** Ternary labels. */
  trueLabel?: string;
  falseLabel?: string;
  /** Query builder constraint fields. */
  constraints?: QueryConstraintDef[];
  /** Custom form renderer for kind 'filter'. */
  renderForm?: (ctx: {
    value: FilterValue;
    onChange: (value: FilterValue) => void;
  }) => ReactNode;
  /** Custom predicate; defaults per kind. Return true to keep record. */
  apply?: (record: Row, value: FilterValue) => boolean;
  /** Indicator labels for active value (TABLE-FILTER-007). */
  indicators?: (value: FilterValue) => string[];
  defaultValue?: FilterValue;
}

export interface QueryConstraintDef {
  name: string;
  label?: string;
  type: 'text' | 'number' | 'boolean' | 'date' | 'select';
  options?: { value: string; label: string }[];
}

export type QueryRule =
  | { type: 'constraint'; field: string; operator: string; value?: unknown }
  | { type: 'group'; boolean: 'and' | 'or'; rules: QueryRule[] };

export type FiltersLayout =
  | 'dropdown'
  | 'modal'
  | 'above-content'
  | 'above-content-collapsible'
  | 'below-content'
  | 'before-content'
  | 'after-content'
  | 'hidden';

export interface TableQueryState {
  search: string;
  columnSearch: Record<string, string>;
  filters: FilterState;
  sortColumn?: string;
  sortDirection: SortDirection;
  page: number;
  perPage: number | 'all';
  group?: string;
}

/**
 * Server data source: given the table's full query state, return
 * one page of records plus the total count across all pages.
 * Search/filter/sort/pagination are then YOUR backend's job — the
 * table stops applying them client-side. Return a bare array when
 * the endpoint is unpaginated (total = array length).
 */
export type TableDataSource<Row = Record<string, unknown>> = (
  query: TableQueryState & { signal: AbortSignal },
) => Promise<TableDataResult<Row> | Row[]>;

export interface TableDataResult<Row = Record<string, unknown>> {
  records: Row[];
  /** Total matching records across all pages (drives pagination) */
  total?: number;
}

/** Declarative endpoint for createTableDataSource. */
export interface TableDataEndpoint<Row = Record<string, unknown>> {
  url: string;
  headers?: AdapterHeaders;
  credentials?: RequestCredentials;
  /** Extra static query params merged into every request */
  params?: Record<string, unknown>;
  /** Rename query params for your API, e.g. { perPage: 'per_page' }.
   *  Defaults: search, page, per_page, sort, direction, group,
   *  filter[name], column_search[name]. */
  paramNames?: Partial<
    Record<'search' | 'page' | 'perPage' | 'sort' | 'direction' | 'group', string>
  >;
  /** Map your JSON to { records, total }. Default understands a bare
   *  array, { data, total }, { data, meta: { total } } (Laravel),
   *  { results, count } (DRF), { items, totalCount }. */
  mapResponse?: (body: unknown) => TableDataResult<Row>;
}

/** Serialize table query state to URLSearchParams (exported so a
 *  hand-written dataSource can reuse the exact same mapping). */
export function tableQueryToSearchParams(
  query: TableQueryState,
  paramNames: TableDataEndpoint['paramNames'] = {},
): URLSearchParams {
  const names = {
    search: 'search',
    page: 'page',
    perPage: 'per_page',
    sort: 'sort',
    direction: 'direction',
    group: 'group',
    ...paramNames,
  };
  const params = new URLSearchParams();
  if (query.search) params.set(names.search, query.search);
  params.set(names.page, String(query.page));
  params.set(names.perPage, String(query.perPage));
  if (query.sortColumn) {
    params.set(names.sort, query.sortColumn);
    params.set(names.direction, query.sortDirection);
  }
  if (query.group) params.set(names.group, query.group);
  for (const [key, value] of Object.entries(query.filters)) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      for (const item of value) params.append(`filter[${key}][]`, String(item));
    } else if (typeof value === 'object') {
      for (const [sub, subValue] of Object.entries(
        value as Record<string, unknown>,
      )) {
        if (subValue !== undefined && subValue !== null && subValue !== '') {
          params.set(`filter[${key}][${sub}]`, String(subValue));
        }
      }
    } else {
      params.set(`filter[${key}]`, String(value));
    }
  }
  for (const [column, term] of Object.entries(query.columnSearch)) {
    if (term) params.set(`column_search[${column}]`, term);
  }
  return params;
}

/** Default response mapping for table endpoints. */
export function mapTableResponse<Row = Record<string, unknown>>(
  body: unknown,
): TableDataResult<Row> {
  if (Array.isArray(body)) return { records: body as Row[], total: body.length };
  if (!body || typeof body !== 'object') return { records: [], total: 0 };
  const root = body as Record<string, unknown>;
  const rows = [root.data, root.results, root.items, root.records].find(
    Array.isArray,
  ) as Row[] | undefined;
  const meta =
    root.meta && typeof root.meta === 'object'
      ? (root.meta as Record<string, unknown>)
      : {};
  const total = [root.total, root.count, root.totalCount, meta.total].find(
    (value): value is number => typeof value === 'number',
  );
  return { records: rows ?? [], total: total ?? rows?.length ?? 0 };
}

/** Build a dataSource from an endpoint object:
 *  dataSource={createTableDataSource({ url: '/api/products' })} */
export function createTableDataSource<Row = Record<string, unknown>>(
  endpoint: TableDataEndpoint<Row>,
): TableDataSource<Row> {
  return async ({ signal, ...query }) => {
    const params = tableQueryToSearchParams(query, endpoint.paramNames);
    const url = appendQueryParams(
      `${endpoint.url}${endpoint.url.includes('?') ? '&' : '?'}${params.toString()}`,
      endpoint.params ?? {},
    );
    const body = await adapterFetch(url, {
      headers: await resolveAdapterHeaders(endpoint.headers),
      credentials: endpoint.credentials,
      signal,
    });
    return endpoint.mapResponse
      ? endpoint.mapResponse(body)
      : mapTableResponse<Row>(body);
  };
}

export interface DataTableProps<Row = Record<string, unknown>> {
  /** Client-side records. Optional when dataSource is set. */
  records?: Row[];
  /**
   * Server adapter: fetch one page per query change (search,
   * filters, sort, page, per-page, group) with an AbortSignal for
   * stale requests. Use createTableDataSource({ url }) for a plain
   * REST endpoint, or write the function for any other transport.
   * While set, the table does not re-filter/sort/paginate locally.
   */
  dataSource?: TableDataSource<Row>;
  /** Total across pages when records are server-paginated by the
   *  host (alternative to returning total from dataSource) */
  totalRecords?: number;
  /** dataSource failure hook (an inline error + Retry also renders) */
  onDataSourceError?: (error: Error) => void;
  /** Records already are one server page (host fetched them, e.g.
   *  via useTableQuery): skip client filter/sort/pagination and use
   *  totalRecords for pagination. Implied by dataSource. */
  serverSide?: boolean;
  columns: ColumnDef<Row>[];
  getRecordId?: (record: Row) => RowId;
  heading?: ReactNode;
  description?: ReactNode;
  headerActions?: (ActionDef<Row> | ActionGroupDef<Row>)[];
  toolbarActions?: (ActionDef<Row> | ActionGroupDef<Row>)[];
  recordActions?: (ActionDef<Row> | ActionGroupDef<Row>)[];
  bulkActions?: (ActionDef<Row> | ActionGroupDef<Row>)[];
  filters?: FilterDef<Row>[];
  filtersLayout?: FiltersLayout;
  deferFilters?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Search debounce ms; original default 500 (TABLE-001 §8). */
  searchDebounceMs?: number;
  defaultSort?: { column: string; direction?: SortDirection };
  paginated?: boolean;
  paginationMode?: 'default' | 'simple' | 'cursor';
  pageSizeOptions?: (number | 'all')[];
  defaultPerPage?: number | 'all';
  selectable?: boolean;
  maxSelectableRecords?: number;
  checkIfRecordIsSelectable?: (record: Row) => boolean;
  groups?: GroupDef<Row>[];
  defaultGroup?: string;
  reorderable?: boolean;
  onReorder?: (records: Row[]) => void;
  striped?: boolean;
  stackedOnMobile?: boolean;
  contentGrid?: number; // cards per row when set
  columnManager?: boolean;
  columnManagerLayout?: 'dropdown' | 'modal';
  isLoading?: boolean;
  emptyState?: {
    heading?: string;
    description?: string;
    icon?: IconName;
    actions?: ActionDef<Row>[];
  };
  recordUrl?: (record: Row) => string | undefined;
  /** Extra row classes per record (Filament recordClasses()). */
  recordClasses?: (record: Row) => string | undefined;
  onRecordClick?: (record: Row) => void;
  /** Inline cell update persistence. */
  onRecordUpdate?: (record: Row, column: string, value: unknown) => void;
  /** Controlled selection (ids as strings). */
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  pollIntervalMs?: number;
  onPoll?: () => void;
  /** Expose query state changes (URL/session persistence by host). */
  onQueryChange?: (query: TableQueryState) => void;
}
