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
import {
  isActionGroup,
  type ActionDef,
  type ActionGroupDef,
} from '../actions/types';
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
  /** Zero-based index within the displayed page (rowIndex() columns). */
  rowIndex?: number;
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
  /** hidden()/visible(): removed from the table entirely (shared API). */
  hidden?: boolean | ((record?: Row) => boolean);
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
  /** TextColumn size(): xs=12 sm=14/24 base=16 lg=18 (spec §5). */
  textSize?: 'xs' | 'sm' | 'base' | 'lg';
  /** TextColumn bulleted() / listWithLineBreaks() list rendering. */
  bulleted?: boolean;
  listWithLineBreaks?: boolean;
  /** TextColumn limitList(n) + expandableLimitedList(). */
  limitList?: number;
  expandableLimitedList?: boolean;
  /** TextColumn rowIndex(): synthetic 1-based row number state. */
  rowIndex?: boolean;
  /** IconColumn size() (default medium) + listWithLineBreaks above. */
  iconSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  /** ImageColumn alt(). */
  alt?: string | ((record: Row) => string);
  /** TextInputColumn prefix/suffix labels + icons. */
  prefix?: string;
  suffix?: string;
  prefixIcon?: IconName;
  suffixIcon?: IconName;
  /** ToggleColumn on/off colors + icons. */
  onColor?: FilamentColor;
  offColor?: FilamentColor;
  onIcon?: IconName;
  offIcon?: IconName;
  /** LayoutStack space(): space-y-1|2|3. */
  space?: 1 | 2 | 3;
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
  /** Values summarizer bulleted() + limit(). */
  bulleted?: boolean;
  limit?: number;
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
  /** titlePrefixedWithLabel(): "{label}: {title}" group heading. */
  titlePrefixedWithLabel?: boolean;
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
  /** hidden()/visible(): filter not rendered (shared BaseFilter API). */
  hidden?: boolean;
  /** Filter::toggle() / checkbox() shortcuts (kind 'filter'). */
  toggle?: boolean;
  checkbox?: boolean;
  /** QueryBuilder maxRules() / maxNestingDepth(). */
  maxRules?: number;
  maxNestingDepth?: number;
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
  | 'before-content-collapsible'
  | 'after-content-collapsible'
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
  /** Direction of the active group; only sent when `group` is set. */
  groupDirection?: SortDirection;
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

/** One server-computed all-records summary value for a column. */
export interface TableSummaryValue {
  /** Matches SummarizerDef.kind (preferred) or label; positional fallback. */
  kind?: SummarizerDef['kind'];
  label?: string;
  /** Raw aggregate: numbers are formatted with the summarizer's
   *  money/prefix/suffix rules; strings/nodes render as-is. */
  value: number | string | ReactNode;
}

/**
 * Server summary contract (audit: all-scope totals were hidden in
 * server mode). Keyed by column name; each entry list aligns with the
 * column's scope:'all' summarizers (matched by kind/label, else order).
 * Return it from dataSource, embed `summaries` in the endpoint JSON
 * (top-level or meta.summaries), or pass serverSummaries when the host
 * fetches pages itself (serverSide). Aggregates must cover the whole
 * filtered set, not the current page.
 */
export type TableSummaries = Record<string, TableSummaryValue[]>;

export interface TableDataResult<Row = Record<string, unknown>> {
  records: Row[];
  /** Total matching records across all pages (drives pagination) */
  total?: number;
  /** All-records summarizer aggregates for the filtered set. */
  summaries?: TableSummaries;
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
   *  group_direction, filter[name], column_search[name]. */
  paramNames?: Partial<
    Record<
      | 'search'
      | 'page'
      | 'perPage'
      | 'sort'
      | 'direction'
      | 'group'
      | 'groupDirection',
      string
    >
  >;
  /** Map your JSON to { records, total }. Default understands a bare
   *  array, { data, total }, { data, meta: { total } } (Laravel),
   *  { results, count } (DRF), { items, totalCount }. */
  mapResponse?: (body: unknown) => TableDataResult<Row>;
}

/** Empty filter values never reach the wire; `false`/`0` are real. */
function isEmptyFilterValue(value: unknown): boolean {
  if (value === undefined || value === null || value === '') return true;
  if (Array.isArray(value)) return value.length === 0;
  if (value instanceof Date) return Number.isNaN(value.getTime());
  if (typeof value === 'object') {
    return Object.keys(value as Record<string, unknown>).length === 0;
  }
  return false;
}

function isQueryRule(value: unknown): value is QueryRule {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const rule = value as Record<string, unknown>;
  return (
    (rule.type === 'group' && Array.isArray(rule.rules)) ||
    (rule.type === 'constraint' &&
      typeof rule.field === 'string' &&
      typeof rule.operator === 'string')
  );
}

/** Query-builder value: a group, one constraint, or a bare rule list. */
function isRuleTreeValue(value: unknown): boolean {
  if (isQueryRule(value)) return true;
  return (
    Array.isArray(value) && value.length > 0 && value.every(isQueryRule)
  );
}

const VALUELESS_RULE_OPERATORS = new Set([
  'isEmpty',
  'isNotEmpty',
  'isTrue',
  'isFalse',
  'is-empty',
  'is-not-empty',
  'is-true',
  'is-false',
]);

/** An untouched query-builder (no complete constraint) is inactive. */
function ruleTreeHasConstraint(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(ruleTreeHasConstraint);
  if (!isQueryRule(value)) return false;
  if (value.type === 'group') return value.rules.some(ruleTreeHasConstraint);
  return (
    VALUELESS_RULE_OPERATORS.has(value.operator) ||
    !isEmptyFilterValue(value.value)
  );
}

/**
 * One filter value → bracket-notation params, recursively:
 *   scalar            filter[status]=active        (false/0 kept)
 *   multi-select      filter[tags][]=x&filter[tags][]=y
 *   date range/object filter[created][from]=2026-01-01&filter[created][to]=…
 *   nested object     filter[price][min][amount]=5
 *   array of objects  filter[items][0][id]=1
 *   Date              ISO string
 *   query-builder     filter[rules]={"type":"group","boolean":"and",…}
 *                     (the whole rule tree as one JSON param — bracket
 *                     notation cannot express nested and/or groups)
 */
function appendFilterValue(
  params: URLSearchParams,
  key: string,
  value: unknown,
): void {
  if (isEmptyFilterValue(value)) return;
  if (value instanceof Date) {
    params.set(key, value.toISOString());
    return;
  }
  if (isRuleTreeValue(value)) {
    if (ruleTreeHasConstraint(value)) params.set(key, JSON.stringify(value));
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      if (isEmptyFilterValue(item)) return;
      if (item !== null && typeof item === 'object' && !(item instanceof Date)) {
        appendFilterValue(params, `${key}[${index}]`, item);
      } else if (item instanceof Date) {
        if (!Number.isNaN(item.getTime())) {
          params.append(`${key}[]`, item.toISOString());
        }
      } else {
        params.append(`${key}[]`, String(item));
      }
    });
    return;
  }
  if (typeof value === 'object') {
    for (const [sub, subValue] of Object.entries(
      value as Record<string, unknown>,
    )) {
      appendFilterValue(params, `${key}[${sub}]`, subValue);
    }
    return;
  }
  params.set(key, String(value));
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
    groupDirection: 'group_direction',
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
  if (query.group) {
    params.set(names.group, query.group);
    if (query.groupDirection) {
      params.set(names.groupDirection, query.groupDirection);
    }
  }
  for (const [key, value] of Object.entries(query.filters)) {
    appendFilterValue(params, `filter[${key}]`, value);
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
  const summaries = [root.summaries, meta.summaries].find(
    (value): value is TableSummaries =>
      typeof value === 'object' && value !== null && !Array.isArray(value),
  );
  return { records: rows ?? [], total: total ?? rows?.length ?? 0, summaries };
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

/** Trigger overrides for recordActionsGrouped (ActionGroup label/icon). */
export interface RecordActionsGroupedOptions {
  label?: string;
  icon?: IconName;
  tooltip?: string;
  dropdownPlacement?: string;
}

/**
 * Resolve recordActionsGrouped: wrap the flat record actions in a
 * single ActionGroup dropdown. Exported for hosts/tests that need
 * the same resolution outside DataTable (e.g. merging page-level
 * default actions into the group before handing them over).
 */
export function groupRecordActions<Row = Record<string, unknown>>(
  actions: (ActionDef<Row> | ActionGroupDef<Row>)[] | undefined,
  grouped: boolean | RecordActionsGroupedOptions | undefined
): (ActionDef<Row> | ActionGroupDef<Row>)[] {
  if (!actions || actions.length === 0) return [];
  if (!grouped) return actions;
  // Already one group: grouping again would nest an ellipsis
  // trigger inside an ellipsis trigger.
  if (actions.length === 1 && isActionGroup(actions[0])) return actions;
  const options = grouped === true ? {} : grouped;
  return [
    {
      label: options.label ?? 'Actions',
      icon: options.icon ?? 'o-ellipsis-vertical',
      tooltip: options.tooltip,
      dropdownPlacement: options.dropdownPlacement,
      actions,
    },
  ];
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
   * Pagination is internal: return `total` and leave `paginated` on
   * (the default) — no external Pagination wrapper is needed.
   * Changing search/filters/sort/group/per-page resets to page 1;
   * if `total` shrinks below the current page, the page clamps to
   * the last page and refetches. Refetches keep the previous rows
   * visible (loading indicator + pulse); only the first load shows
   * the skeleton.
   */
  dataSource?: TableDataSource<Row>;
  /** Total across pages when records are server-paginated by the
   *  host (alternative to returning total from dataSource) */
  totalRecords?: number;
  /** dataSource failure hook (an inline error + Retry also renders) */
  onDataSourceError?: (error: Error) => void;
  /** dataSource success hook: the normalized page + the query that
   *  produced it (bare-array results report total = row count). */
  onDataSourceSuccess?: (
    result: TableDataResult<Row>,
    query: TableQueryState,
  ) => void;
  /**
   * Seed the query state (search, columnSearch, filters, sort, page,
   * perPage, group) — e.g. restored from the URL. Read once on mount;
   * later changes are ignored (pair with onQueryChange to persist).
   * Wins over defaultSort/defaultPerPage/defaultGroup; filter values
   * merge over each filter's defaultValue.
   */
  initialQuery?: Partial<TableQueryState>;
  /**
   * Bump (counter/timestamp/id) to refetch the current query without
   * changing it — e.g. after a create/edit/delete elsewhere. Server
   * mode only; the previous page stays visible while refetching.
   */
  reloadKey?: string | number;
  /** Records already are one server page (host fetched them, e.g.
   *  via useTableQuery): skip client filter/sort/pagination and use
   *  totalRecords for pagination. Implied by dataSource. */
  serverSide?: boolean;
  /** All-records summaries when the host fetches pages itself
   *  (serverSide); with dataSource, return summaries in the result. */
  serverSummaries?: TableSummaries;
  columns: ColumnDef<Row>[];
  getRecordId?: (record: Row) => RowId;
  heading?: ReactNode;
  description?: ReactNode;
  headerActions?: (ActionDef<Row> | ActionGroupDef<Row>)[];
  toolbarActions?: (ActionDef<Row> | ActionGroupDef<Row>)[];
  recordActions?: (ActionDef<Row> | ActionGroupDef<Row>)[];
  /**
   * Group every record action into one dropdown (the official
   * tables that wrap row actions in a single ActionGroup with an
   * ellipsis trigger). `true` uses label "Actions" and the
   * ellipsis-vertical icon; pass an object to override the trigger.
   * Actions already supplied as a single ActionGroup are left
   * as-is, so hosts that pre-group (and ManageRecordsPage /
   * RelationManager defaults merged into that group) never get a
   * nested second trigger. Per-record hidden/authorized rules keep
   * applying inside the group, and the trigger disappears when no
   * action is visible for a record.
   */
  recordActionsGrouped?: boolean | RecordActionsGroupedOptions;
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
  /** Server-mode select-all-across-pages: total matching records and
   * the host handler that fetches them (ids live server-side, so the
   * package cannot invent them). Shows "Select all {total} records"
   * in the selection bar like the client-side path. Return the
   * matching records and the table merges their ids into the
   * selection (respecting checkIfRecordIsSelectable /
   * maxSelectableRecords) and caches the rows so bulk actions
   * receive every selected record, not just the current page.
   * Returning void leaves selection to the host (controlled
   * selectedIds). */
  totalSelectableRecords?: number;
  onSelectAllMatching?: () => Row[] | void | Promise<Row[] | void>;
  /** Render multiple bulk actions as one "Bulk actions" dropdown
   * (official table toolbar). Default true when >1 bulk action. */
  bulkActionsDropdown?: boolean;
  /** Mirror query state into the URL search params (tableSearch,
   * tableFilters, tableSortColumn, ... + page/perPage) via
   * history.replaceState, preserving unrelated params. */
  syncQueryToUrl?: boolean;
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
  /**
   * Filament recordUrl: clicking any cell of a row navigates here
   * (the resource's view or edit page, per resource), except
   * interactive elements — selection checkbox, record actions,
   * links, inline-editable/copyable cells. Ctrl/cmd/shift/middle
   * click opens a new tab. Return undefined for records that must
   * not navigate; their rows stay inert. Rows are keyboard
   * activatable (Enter/Space when the row itself is focused).
   */
  recordUrl?: (record: Row) => string | undefined;
  /** recordUrl open in a new tab. */
  recordUrlNewTab?: boolean;
  /** Column manager: apply visibility on Apply, not live. */
  deferColumnManager?: boolean;
  /** Extra row classes per record (Filament recordClasses()). */
  recordClasses?: (record: Row) => string | undefined;
  /** Filament recordAction: row click handler (e.g. open the manage
   *  modal). Same cell/interactive/keyboard rules as recordUrl;
   *  takes precedence over recordUrl when both are set. */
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
