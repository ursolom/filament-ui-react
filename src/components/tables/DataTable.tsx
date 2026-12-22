/**
 * DataTable — table ENGINE
 * TABLE-001 (overview/anatomy), TABLE-002 (grouping),
 * TABLE-003 (summarizers), TABLE-004 (column manager)
 *
 * Spec: 03-components/tables/TABLE_OVERVIEW.md, grouping.md,
 * summarizers.md, column-manager.md. Contract: ./types.ts
 * (DataTableProps). Cell rendering: ./columns (renderColumnCell,
 * leafColumns, columnLabel, isLayoutColumn). Filters: ./filters
 * (applyFilters, FilterForm, filterIndicators, activeFilterCount).
 * Actions: ../actions ActionRenderer / BulkAction.
 *
 * Client-side query pipeline mirrors the original order
 * (TABLE-001 §8): filters → search → grouping order → sort →
 * pagination → summaries. Search debounce defaults to 500ms
 * (TABLE-001 §8, VERIFIED). Polling pauses while reordering (§7).
 *
 * TODO-VERIFY: exact UI copy (selection/indicator/reorder/empty
 * strings), trigger icons, cursor-pagination semantics (emulated
 * client-side as prev/next), summary default scope, and column
 * reordering in the manager (no DataTableProps field for it).
 */

import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { ActionGroup, ActionRenderer, BulkAction, BulkActionGroup } from '../actions';
import { isActionGroup, type ActionDef, type ActionGroupDef } from '../actions/types';
import { Button } from '../primitives/Button';
import { Dropdown } from '../primitives/Dropdown';
import { EmptyState } from '../primitives/EmptyState';
import { Icon } from '../primitives/Icon';
import { IconButton } from '../primitives/IconButton';
import { Input } from '../primitives/Input';
import { InputCheckbox } from '../primitives/InputCheckbox';
import { InputSelect } from '../primitives/InputSelect';
import { InputWrapper } from '../primitives/InputWrapper';
import { LoadingIndicator } from '../primitives/LoadingIndicator';
import { Modal } from '../primitives/Modal';
import { Pagination } from '../primitives/Pagination';
import {
  columnLabel,
  isLayoutColumn,
  leafColumns,
  renderColumnCell,
} from './columns';
import {
  activeFilterCount,
  applyFilters,
  filterIndicators,
  FilterForm,
} from './filters';
import {
  getPathValue,
  type ColumnDef,
  type DataTableProps,
  type FilterState,
  type GroupDef,
  type SummarizerDef,
} from './types';

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function stringifyValue(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(stringifyValue).join(' ');
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') return '';
  return String(value);
}

function columnValue<Row>(column: ColumnDef<Row>, record: Row): unknown {
  return column.getState
    ? column.getState(record)
    : getPathValue(record, column.name);
}

/** Split-term match (TABLE-001 §8): every term must appear somewhere. */
function matchesSearch(haystacks: string[], search: string): boolean {
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = haystacks.join(' ').toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

function compareValues(a: unknown, b: unknown): number {
  if (a === null || a === undefined) {
    return b === null || b === undefined ? 0 : 1; // nulls last
  }
  if (b === null || b === undefined) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'boolean' && typeof b === 'boolean') {
    return Number(a) - Number(b);
  }
  return stringifyValue(a).localeCompare(stringifyValue(b), undefined, {
    numeric: true,
    sensitivity: 'base',
  });
}

function defaultFilterState<Row>(
  filters: DataTableProps<Row>['filters']
): FilterState {
  const state: FilterState = {};
  for (const filter of filters ?? []) {
    if (filter.defaultValue !== undefined) {
      state[filter.name] = filter.defaultValue;
    }
  }
  return state;
}

/** Drop hidden toggleable columns, recursing into groups/layouts. */
function filterVisibleColumns<Row>(
  columns: ColumnDef<Row>[],
  hidden: ReadonlySet<string>
): ColumnDef<Row>[] {
  const visible: ColumnDef<Row>[] = [];
  for (const column of columns) {
    if (column.toggleable && hidden.has(column.name)) continue;
    if (column.columns?.length) {
      const children = filterVisibleColumns(column.columns, hidden);
      if (children.length === 0) continue;
      visible.push({ ...column, columns: children });
    } else {
      visible.push(column);
    }
  }
  return visible;
}

/** Cell columns: column groups expand to children; layout columns stay
 *  a single cell (their children render inside renderColumnCell). */
function expandColumnGroups<Row>(
  columns: ColumnDef<Row>[]
): ColumnDef<Row>[] {
  const cells: ColumnDef<Row>[] = [];
  for (const column of columns) {
    if (column.kind === 'column-group' && column.columns?.length) {
      cells.push(...expandColumnGroups(column.columns));
    } else {
      cells.push(column);
    }
  }
  return cells;
}

interface ToggleableEntry<Row> {
  column: ColumnDef<Row>;
  grouped: boolean;
}

/** Column-manager list (TABLE-004 §8: only toggleable columns listed,
 *  group children indented). */
function collectToggleable<Row>(
  columns: ColumnDef<Row>[],
  grouped = false
): ToggleableEntry<Row>[] {
  const entries: ToggleableEntry<Row>[] = [];
  for (const column of columns) {
    if (column.kind === 'column-group' && column.columns?.length) {
      entries.push(...collectToggleable(column.columns, true));
    } else if (isLayoutColumn(column) && column.columns?.length) {
      entries.push(...collectToggleable(column.columns, grouped));
    } else if (column.toggleable) {
      entries.push({ column, grouped });
    }
  }
  return entries;
}

function initialHiddenColumns<Row>(columns: ColumnDef<Row>[]): Set<string> {
  const hidden = new Set<string>();
  for (const leaf of leafColumns(columns)) {
    if (leaf.toggleable && leaf.toggledHiddenByDefault) {
      hidden.add(leaf.name);
    }
  }
  return hidden;
}

/* ------------------------------------------------------------------ */
/* Summarizers (TABLE-003)                                             */
/* ------------------------------------------------------------------ */

const SUMMARY_LABELS: Record<SummarizerDef['kind'], string> = {
  sum: 'Sum',
  average: 'Average',
  count: 'Count',
  range: 'Range',
  values: 'Values',
  custom: 'Summary',
};

function formatSummaryNumber<Row>(
  column: ColumnDef<Row>,
  def: SummarizerDef<Row>,
  value: number
): string {
  const currency = def.money ?? column.money;
  let formatted: string;
  if (currency) {
    // en-US so USD renders "$", not locale-dependent "US$".
    formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(value);
  } else {
    formatted = value.toLocaleString(undefined, {
      maximumFractionDigits: def.kind === 'average' ? 2 : 10,
    });
  }
  return `${def.prefix ?? ''}${formatted}${def.suffix ?? ''}`;
}

function summarize<Row>(
  column: ColumnDef<Row>,
  def: SummarizerDef<Row>,
  records: Row[]
): ReactNode {
  if (def.kind === 'custom') {
    return def.calculate ? def.calculate(records) : null;
  }
  const values = records
    .map((record) => columnValue(column, record))
    .filter((value) => value !== null && value !== undefined && value !== '');

  if (def.kind === 'count') {
    return formatSummaryNumber(column, def, values.length);
  }
  if (def.kind === 'values') {
    const unique = [...new Set(values.map(stringifyValue))];
    return (
      <ul className="fi-ta-values-summary-list">
        {unique.map((value) => (
          <li key={value}>{value}</li>
        ))}
      </ul>
    );
  }

  const numbers = values
    .map((value) => (typeof value === 'number' ? value : Number(value)))
    .filter((value) => Number.isFinite(value));
  if (numbers.length === 0) return '—';

  if (def.kind === 'sum') {
    return formatSummaryNumber(
      column,
      def,
      numbers.reduce((total, value) => total + value, 0)
    );
  }
  if (def.kind === 'average') {
    return formatSummaryNumber(
      column,
      def,
      numbers.reduce((total, value) => total + value, 0) / numbers.length
    );
  }
  // range
  const min = Math.min(...numbers);
  const max = Math.max(...numbers);
  return min === max
    ? formatSummaryNumber(column, def, min)
    : `${formatSummaryNumber(column, def, min)} – ${formatSummaryNumber(column, def, max)}`;
}

interface SummaryEntry<Row> {
  column: ColumnDef<Row>;
  def: SummarizerDef<Row>;
}

/** Summaries attached to a cell column (layout cells gather leaves'). */
function summariesForCell<Row>(
  column: ColumnDef<Row>,
  scope: 'page' | 'all'
): SummaryEntry<Row>[] {
  const leaves = isLayoutColumn(column) ? leafColumns([column]) : [column];
  const entries: SummaryEntry<Row>[] = [];
  for (const leaf of leaves) {
    for (const def of leaf.summaries ?? []) {
      // TODO-VERIFY default scope; original defaults to page summary.
      if ((def.scope ?? 'page') === scope) entries.push({ column: leaf, def });
    }
  }
  return entries;
}

/* ------------------------------------------------------------------ */
/* DataTable                                                           */
/* ------------------------------------------------------------------ */

const EMPTY_RECORDS: never[] = [];

export function DataTable<Row = Record<string, unknown>>(
  props: DataTableProps<Row>
) {
  const {
    records: recordsProp,
    dataSource,
    totalRecords,
    onDataSourceError,
    serverSide = false,
    columns,
    heading,
    description,
    headerActions,
    toolbarActions,
    recordActions,
    bulkActions,
    filters,
    filtersLayout = 'dropdown',
    deferFilters = false,
    searchPlaceholder,
    searchDebounceMs = 500,
    defaultSort,
    paginated = true,
    paginationMode = 'default',
    pageSizeOptions = [10, 25, 50],
    defaultPerPage,
    maxSelectableRecords,
    checkIfRecordIsSelectable,
    groups,
    defaultGroup,
    reorderable = false,
    onReorder,
    striped = false,
    stackedOnMobile = false,
    contentGrid,
    columnManagerLayout = 'dropdown',
    isLoading: isLoadingProp = false,
    emptyState,
    recordUrl,
    onRecordClick,
    onRecordUpdate,
    recordClasses,
    selectedIds: controlledSelectedIds,
    onSelectionChange,
    pollIntervalMs,
    onPoll,
    onQueryChange,
  } = props;

  const records = recordsProp ?? EMPTY_RECORDS;
  const serverMode = Boolean(dataSource) || serverSide;
  const [serverRecords, setServerRecords] = useState<Row[] | null>(null);
  const [serverTotal, setServerTotal] = useState<number | undefined>();
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverReloadTick, setServerReloadTick] = useState(0);
  const isLoading = isLoadingProp || serverLoading;

  const getRecordId = props.getRecordId ?? ((record: Row) => {
    const id = getPathValue(record, 'id');
    return typeof id === 'string' || typeof id === 'number'
      ? id
      : stringifyValue(id);
  });
  const recordId = (record: Row): string => String(getRecordId(record));

  const selectable =
    props.selectable ?? Boolean(bulkActions && bulkActions.length > 0);
  const hasRecordActions = Boolean(recordActions && recordActions.length > 0);
  const hasFilters = Boolean(filters && filters.length > 0);

  /* ------------------------------ state ------------------------------ */

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [columnSearchInput, setColumnSearchInput] = useState<
    Record<string, string>
  >({});
  const [columnSearch, setColumnSearch] = useState<Record<string, string>>(
    {}
  );
  const [filterState, setFilterState] = useState<FilterState>(() =>
    defaultFilterState(filters)
  );
  const [draftFilterState, setDraftFilterState] =
    useState<FilterState>(filterState);
  const [sortColumn, setSortColumn] = useState<string | undefined>(
    defaultSort?.column
  );
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(
    defaultSort?.direction ?? 'asc'
  );
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState<number | 'all'>(
    defaultPerPage ?? pageSizeOptions[0] ?? 10
  );
  const [groupName, setGroupName] = useState<string | undefined>(defaultGroup);
  const [groupDirection, setGroupDirection] = useState<'asc' | 'desc'>('asc');
  const [internalSelectedIds, setInternalSelectedIds] = useState<string[]>([]);
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(() =>
    initialHiddenColumns(columns)
  );
  const [collapsedOverrides, setCollapsedOverrides] = useState<
    Record<string, boolean>
  >({});
  const [reordering, setReordering] = useState(false);
  const [orderedRecords, setOrderedRecords] = useState<Row[]>(records);
  const [dragArmedId, setDragArmedId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(
    filtersLayout === 'before-content' || filtersLayout === 'after-content'
  );
  const [columnManagerOpen, setColumnManagerOpen] = useState(false);

  const selectedIds = controlledSelectedIds ?? internalSelectedIds;
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const setSelectedIds = (next: string[]) => {
    if (controlledSelectedIds === undefined) setInternalSelectedIds(next);
    onSelectionChange?.(next);
  };

  /* --------------------------- side effects -------------------------- */

  // Debounced global search (500ms original default, TABLE-001 §8).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, searchDebounceMs);
    return () => window.clearTimeout(timer);
  }, [searchInput, searchDebounceMs]);

  // Debounced individual column search.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setColumnSearch(columnSearchInput);
      setPage(1);
    }, searchDebounceMs);
    return () => window.clearTimeout(timer);
  }, [columnSearchInput, searchDebounceMs]);

  // Keep the manual order in sync with external record changes, while
  // ignoring the host echoing our own onReorder result back.
  const lastEmittedOrderRef = useRef<string[] | null>(null);
  useEffect(() => {
    const incomingIds = records.map(recordId);
    const currentIds = orderedRecords.map(recordId);
    const sameAsCurrent =
      incomingIds.length === currentIds.length &&
      incomingIds.every((id, index) => id === currentIds[index]);
    const sameAsEmitted =
      lastEmittedOrderRef.current !== null &&
      incomingIds.length === lastEmittedOrderRef.current.length &&
      incomingIds.every(
        (id, index) => id === lastEmittedOrderRef.current?.[index]
      );
    if (sameAsCurrent || sameAsEmitted) {
      // Same order: refresh record objects (host may have renumbered
      // the sort column after onReorder).
      setOrderedRecords(records);
    } else if (
      incomingIds.length === currentIds.length &&
      incomingIds.every((id) => currentIds.includes(id)) &&
      lastEmittedOrderRef.current !== null
    ) {
      // Same set, different order, not our emitted order: keep the
      // manual order but refresh objects by id.
      const byId = new Map(records.map((record) => [recordId(record), record]));
      setOrderedRecords(
        orderedRecords.map((record) => byId.get(recordId(record)) ?? record)
      );
    } else {
      setOrderedRecords(records);
    }
    // recordId derives from props; orderedRecords intentionally read once
    // per records change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records]);

  // Polling (TABLE-001 §7: paused while reordering).
  const onPollRef = useRef(onPoll);
  onPollRef.current = onPoll;
  useEffect(() => {
    if (!pollIntervalMs || reordering) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      onPollRef.current?.();
      // Server mode: polling refetches the current page.
      if (dataSourceRef.current) setServerReloadTick((tick) => tick + 1);
    }, pollIntervalMs);
    return () => window.clearInterval(timer);
  }, [pollIntervalMs, reordering]);

  // Query-state emission for host URL/session persistence (TABLE-001 §10).
  const onQueryChangeRef = useRef(onQueryChange);
  onQueryChangeRef.current = onQueryChange;
  useEffect(() => {
    onQueryChangeRef.current?.({
      search,
      columnSearch,
      filters: filterState,
      sortColumn,
      sortDirection,
      page,
      perPage,
      group: groupName,
    });
  }, [
    search,
    columnSearch,
    filterState,
    sortColumn,
    sortDirection,
    page,
    perPage,
    groupName,
  ]);

  // Server data source: one fetch per query change, stale requests
  // aborted. The function identity may change every render (inline
  // arrow), so it is read through a ref and only the query drives it.
  const dataSourceRef = useRef(dataSource);
  dataSourceRef.current = dataSource;
  const onDataSourceErrorRef = useRef(onDataSourceError);
  onDataSourceErrorRef.current = onDataSourceError;
  useEffect(() => {
    const source = dataSourceRef.current;
    if (!source) return;
    const controller = new AbortController();
    setServerLoading(true);
    source({
      search,
      columnSearch,
      filters: filterState,
      sortColumn,
      sortDirection,
      page,
      perPage,
      group: groupName,
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        const rows = Array.isArray(result) ? result : result.records;
        setServerRecords(rows);
        setServerTotal(
          Array.isArray(result) ? rows.length : result.total,
        );
        setServerError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const failure = err instanceof Error ? err : new Error(String(err));
        setServerError(failure.message);
        onDataSourceErrorRef.current?.(failure);
      })
      .finally(() => {
        if (!controller.signal.aborted) setServerLoading(false);
      });
    return () => controller.abort();
  }, [
    search,
    columnSearch,
    filterState,
    sortColumn,
    sortDirection,
    page,
    perPage,
    groupName,
    serverReloadTick,
    serverMode,
  ]);

  /* ------------------------- derived columns ------------------------- */

  const visibleColumns = useMemo(
    () => filterVisibleColumns(columns, hiddenColumns),
    [columns, hiddenColumns]
  );
  const cellColumns = useMemo(
    () => expandColumnGroups(visibleColumns),
    [visibleColumns]
  );
  const visibleLeaves = useMemo(
    () => leafColumns(visibleColumns),
    [visibleColumns]
  );
  const toggleableEntries = useMemo(
    () => collectToggleable(columns),
    [columns]
  );
  const showColumnManager =
    props.columnManager ?? toggleableEntries.length > 0;
  const hasColumnGroupRow = visibleColumns.some(
    (column) => column.kind === 'column-group' && column.columns?.length
  );
  const individuallySearchableLeaves = visibleLeaves.filter(
    (column) => column.individuallySearchable
  );
  const searchableLeaves = visibleLeaves.filter(
    (column) => column.searchable
  );
  const showSearch =
    props.searchable ?? searchableLeaves.length > 0;
  const searchColumns =
    searchableLeaves.length > 0 ? searchableLeaves : visibleLeaves;

  const activeGroup: GroupDef<Row> | undefined = groups?.find(
    (group) => group.name === groupName
  );

  /* --------------------------- query pipeline ------------------------ */

  const baseRecords = dataSource
    ? (serverRecords ?? records)
    : serverSide
      ? records
      : reorderable
      ? orderedRecords
      : records;

  const filteredRecords = useMemo(() => {
    // Server mode: the backend already applied search/filters.
    if (serverMode) return baseRecords;
    let result = hasFilters
      ? applyFilters(baseRecords, filters ?? [], filterState)
      : baseRecords;
    if (search.trim()) {
      result = result.filter((record) =>
        matchesSearch(
          searchColumns.map((column) =>
            stringifyValue(columnValue(column, record))
          ),
          search
        )
      );
    }
    for (const [name, term] of Object.entries(columnSearch)) {
      if (!term.trim()) continue;
      const column = visibleLeaves.find((leaf) => leaf.name === name);
      if (!column) continue;
      result = result.filter((record) =>
        matchesSearch([stringifyValue(columnValue(column, record))], term)
      );
    }
    return result;
    // searchColumns/visibleLeaves derive from visibleColumns.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseRecords, filters, filterState, hasFilters, search, columnSearch, visibleColumns, serverMode]);

  const sortedRecords = useMemo(() => {
    if (serverMode) return filteredRecords; // backend sorted the page
    if (reordering) return filteredRecords; // manual order wins (§7)
    const sortLeaf = visibleLeaves.find((leaf) => leaf.name === sortColumn);
    if (!activeGroup && !sortLeaf) return filteredRecords;
    const direction = sortDirection === 'desc' ? -1 : 1;
    const groupDir = groupDirection === 'desc' ? -1 : 1;
    return [...filteredRecords].sort((a, b) => {
      if (activeGroup) {
        const byGroup =
          compareValues(
            activeGroup.getValue
              ? activeGroup.getValue(a)
              : getPathValue(a, activeGroup.name),
            activeGroup.getValue
              ? activeGroup.getValue(b)
              : getPathValue(b, activeGroup.name)
          ) * groupDir;
        if (byGroup !== 0) return byGroup;
      }
      if (sortLeaf) {
        return (
          compareValues(columnValue(sortLeaf, a), columnValue(sortLeaf, b)) *
          direction
        );
      }
      return 0;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredRecords, reordering, sortColumn, sortDirection, activeGroup, groupDirection, visibleColumns, serverMode]);

  const total = serverMode
    ? (serverTotal ?? totalRecords ?? sortedRecords.length)
    : (totalRecords ?? sortedRecords.length);
  const pageCount =
    !paginated || perPage === 'all' || reordering
      ? 1
      : Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, pageCount);
  const pageRecords =
    serverMode || !paginated || perPage === 'all' || reordering
      ? sortedRecords
      : sortedRecords.slice((safePage - 1) * perPage, safePage * perPage);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  /* ---------------- Smooth mode: delete collapse + search FLIP ----- */
  const smoothMotion = () =>
    typeof document !== 'undefined' &&
    document.documentElement.dataset.motion === 'smooth' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [exitingRows, setExitingRows] = useState<
    { record: Row; index: number }[]
  >([]);
  const prevPageRef = useRef<{ ids: string[]; records: Row[]; search: string; page: number } | null>(null);
  const contentCtnRef = useRef<HTMLDivElement>(null);
  const prevContentHeightRef = useRef<number | null>(null);

  useEffect(() => {
    const prev = prevPageRef.current;
    const ids = pageRecords.map((record) => recordId(record));
    prevPageRef.current = { ids, records: pageRecords, search, page: safePage };
    if (!prev || !smoothMotion()) return;
    // Only collapse on delete-like removals: same search + page,
    // rows vanished without new rows replacing the whole set.
    if (prev.search !== search || prev.page !== safePage) return;
    const removed = prev.records
      .map((record, index) => ({ record, index }))
      .filter(({ record }) => !ids.includes(recordId(record)));
    if (removed.length === 0 || removed.length > 5) return;
    setExitingRows(removed);
    const timer = window.setTimeout(() => setExitingRows([]), 340);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageRecords, search, safePage]);

  // Search results: container height FLIPs, rows re-stagger
  // (tbody keyed by search term in Smooth mode below).
  useEffect(() => {
    const ctn = contentCtnRef.current;
    if (!ctn) return;
    const prev = prevContentHeightRef.current;
    const next = ctn.scrollHeight;
    prevContentHeightRef.current = next;
    if (
      prev === null ||
      prev === next ||
      !smoothMotion() ||
      typeof ctn.animate !== 'function'
    ) {
      return;
    }
    ctn.animate([{ height: `${prev}px` }, { height: `${next}px` }], {
      duration: 280,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, pageRecords.length]);

  /* ------------------------------ grouping --------------------------- */

  interface GroupBucket {
    key: string;
    value: unknown;
    records: Row[];
  }

  const groupBuckets: GroupBucket[] | null = useMemo(() => {
    if (!activeGroup || reordering) return null;
    const buckets = new Map<string, GroupBucket>();
    for (const record of pageRecords) {
      const value = activeGroup.getValue
        ? activeGroup.getValue(record)
        : getPathValue(record, activeGroup.name);
      const key = stringifyValue(value);
      const bucket = buckets.get(key);
      if (bucket) bucket.records.push(record);
      else buckets.set(key, { key, value, records: [record] });
    }
    return [...buckets.values()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGroup, reordering, pageRecords]);

  const isGroupCollapsed = (key: string): boolean =>
    collapsedOverrides[key] ??
    Boolean(activeGroup?.collapsible && activeGroup?.collapsedByDefault);

  /* ------------------------------ selection -------------------------- */

  const isSelectable = (record: Row): boolean =>
    checkIfRecordIsSelectable ? checkIfRecordIsSelectable(record) : true;

  const selectablePageRecords = pageRecords.filter(isSelectable);
  const selectedPageCount = selectablePageRecords.filter((record) =>
    selectedSet.has(recordId(record))
  ).length;
  const pageCheckboxChecked =
    selectablePageRecords.length > 0 &&
    selectedPageCount === selectablePageRecords.length;
  const pageCheckboxIndeterminate =
    selectedPageCount > 0 && !pageCheckboxChecked;

  const matchingSelectableIds = filteredRecords
    .filter(isSelectable)
    .map(recordId);
  const atSelectionLimit =
    maxSelectableRecords !== undefined &&
    selectedIds.length >= maxSelectableRecords;

  const toggleRecordSelection = (record: Row, checked: boolean) => {
    const id = recordId(record);
    if (checked) {
      if (selectedSet.has(id) || atSelectionLimit) return;
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter((selected) => selected !== id));
    }
  };

  const toggleRecordsSelection = (targetRecords: Row[], checked: boolean) => {
    const targetIds = targetRecords.filter(isSelectable).map(recordId);
    if (checked) {
      const merged = [...selectedIds];
      for (const id of targetIds) {
        if (merged.includes(id)) continue;
        if (
          maxSelectableRecords !== undefined &&
          merged.length >= maxSelectableRecords
        ) {
          break;
        }
        merged.push(id);
      }
      setSelectedIds(merged);
    } else {
      const targetSet = new Set(targetIds);
      setSelectedIds(selectedIds.filter((id) => !targetSet.has(id)));
    }
  };

  const selectAllMatching = () => {
    const capped =
      maxSelectableRecords !== undefined
        ? matchingSelectableIds.slice(0, maxSelectableRecords)
        : matchingSelectableIds;
    setSelectedIds(capped);
  };

  const selectedRecords = baseRecords.filter((record) =>
    selectedSet.has(recordId(record))
  );

  /* ------------------------------ reordering ------------------------- */

  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const next = [...orderedRecords];
    const fromIndex = next.findIndex((record) => recordId(record) === dragId);
    const toIndex = next.findIndex((record) => recordId(record) === targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    lastEmittedOrderRef.current = next.map(recordId);
    setOrderedRecords(next);
    onReorder?.(next);
  };

  const clearDrag = () => {
    setDragArmedId(null);
    setDragId(null);
    setDragOverId(null);
  };

  /* --------------------------- filter handling ----------------------- */

  const applyFilterState = (next: FilterState) => {
    setFilterState(next);
    setPage(1);
  };

  const openFilters = () => {
    setDraftFilterState(filterState);
    setFiltersOpen(true);
  };

  const resetFilters = () => {
    const defaults = defaultFilterState(filters);
    if (deferFilters) setDraftFilterState(defaults);
    else applyFilterState(defaults);
  };

  const applyDeferredFilters = () => {
    applyFilterState(draftFilterState);
    if (filtersLayout === 'dropdown' || filtersLayout === 'modal') {
      setFiltersOpen(false);
    }
  };

  const indicators = hasFilters
    ? filterIndicators(filters ?? [], filterState, applyFilterState)
    : [];
  const filterCount = hasFilters
    ? activeFilterCount(filters ?? [], filterState)
    : 0;
  const hasActiveSearch = search.trim().length > 0;
  const isFiltered = hasActiveSearch || indicators.length > 0;

  const clearSearch = () => {
    setSearchInput('');
    setSearch('');
    setPage(1);
  };

  const removeAllIndicators = () => {
    applyFilterState(defaultFilterState(filters));
    clearSearch();
  };

  // Compact above-content panel carries Reset as top-right text in
  // its header (official demo), so the form body drops the bottom
  // outlined Reset and the query-builder chrome (FilterForm compact).
  const renderFiltersForm = (compact = false) => (
    <>
      <FilterForm
        filters={filters ?? []}
        state={deferFilters ? draftFilterState : filterState}
        compact={compact}
        onChange={
          deferFilters ? setDraftFilterState : applyFilterState
        }
      />
      {(!compact || deferFilters) && (
        <div className="fi-ta-filters-actions">
          {deferFilters && (
            <Button size="sm" onClick={applyDeferredFilters}>
              Apply filters
            </Button>
          )}
          {!compact && (
            <Button
              size="sm"
              color="gray"
              outlined
              onClick={resetFilters}
            >
              Reset
            </Button>
          )}
        </div>
      )}
    </>
  );
  const filtersForm = renderFiltersForm();

  /* --------------------------- column manager ------------------------ */

  const toggleColumnVisibility = (name: string, visible: boolean) => {
    setHiddenColumns((previous) => {
      const next = new Set(previous);
      if (visible) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const columnManagerPanel = (
    <div className="fi-ta-col-manager">
      <div className="fi-ta-col-manager-header">
        <h3 className="fi-ta-col-manager-heading">Columns</h3>
        <button
          type="button"
          className="fi-ta-indicator-link"
          onClick={() => setHiddenColumns(initialHiddenColumns(columns))}
        >
          Reset
        </button>
      </div>
      <div className="fi-ta-col-manager-items">
        {toggleableEntries.map(({ column, grouped }, entryIndex) => {
          const inputId = `fi-ta-col-${column.name}`;
          return (
            <div
              key={`${column.name}-${entryIndex}`}
              className={`fi-ta-col-manager-item${grouped ? ' fi-grouped' : ''}`}
            >
              <InputCheckbox
                id={inputId}
                checked={!hiddenColumns.has(column.name)}
                onChange={(event) =>
                  toggleColumnVisibility(column.name, event.target.checked)
                }
              />
              <label
                htmlFor={inputId}
                className="fi-ta-col-manager-item-label"
              >
                {columnLabel(column)}
              </label>
            </div>
          );
        })}
      </div>
      {columnManagerLayout === 'modal' && (
        <div className="fi-ta-col-manager-actions">
          <Button size="sm" onClick={() => setColumnManagerOpen(false)}>
            Close
          </Button>
        </div>
      )}
    </div>
  );

  /* --------------------------- render helpers ------------------------ */

  const showReorderHandle = reorderable && reordering;
  const leadingCellCount =
    (showReorderHandle ? 1 : 0) + (selectable ? 1 : 0);
  const totalColumnCount =
    leadingCellCount + cellColumns.length + (hasRecordActions ? 1 : 0);

  const renderActions = (
    defs: (ActionDef<Row> | ActionGroupDef<Row>)[],
    record?: Row,
    placement: 'header' | 'record' = 'header'
  ) =>
    defs.map((def, index) =>
      isActionGroup(def) ? (
        <ActionGroup
          key={`${def.label ?? 'group'}-${index}`}
          def={def}
          record={record}
        />
      ) : (
        <ActionRenderer
          key={`${def.name}-${index}`}
          // Filament table record actions are inline text links by
          // default; only an explicit variant (icon-button etc.)
          // overrides. Header/toolbar actions stay solid buttons.
          def={
            placement === 'record' && !def.variant
              ? { ...def, variant: 'link' as const }
              : def
          }
          record={record}
        />
      )
    );

  const renderCell = (column: ColumnDef<Row>, record: Row): ReactNode =>
    renderColumnCell(column, {
      record,
      value: columnValue(column, record),
      onUpdate: (value) => {
        column.onUpdate?.(record, value);
        onRecordUpdate?.(record, column.name, value);
      },
    });

  const handleRecordClick = (record: Row, event: MouseEvent) => {
    if (!onRecordClick && !recordUrl) return;
    const target = event.target as HTMLElement;
    if (
      target.closest(
        'a, button, input, select, textarea, label, [data-no-row-click]'
      )
    ) {
      return;
    }
    if (onRecordClick) {
      onRecordClick(record);
      return;
    }
    const url = recordUrl?.(record);
    // TODO-VERIFY new-tab option has no DataTableProps field.
    if (url) window.open(url, '_self');
  };

  const summaryScopesPresent = (['page', 'all'] as const).filter((scope) =>
    cellColumns.some((column) => summariesForCell(column, scope).length > 0)
  );

  const renderSummaryRow = (
    scope: 'page' | 'all',
    scopeRecords: Row[],
    keyPrefix: string,
    showScopeHeader: boolean
  ): ReactNode => {
    const hasEntries = cellColumns.some(
      (column) => summariesForCell(column, scope).length > 0
    );
    if (!hasEntries) return null;
    return (
      <Fragment key={`${keyPrefix}-${scope}`}>
        {showScopeHeader && (
          <tr className="fi-ta-summary-header-row">
            <th
              className="fi-ta-summary-header-cell"
              colSpan={totalColumnCount}
              scope="colgroup"
            >
              {/* TODO-VERIFY scope header copy (TABLE-003 §4) */}
              {scope === 'page' ? 'Page summary' : 'All records summary'}
            </th>
          </tr>
        )}
        <tr className="fi-ta-summary-row">
          {leadingCellCount > 0 && (
            <td className="fi-ta-summary-cell" colSpan={leadingCellCount} />
          )}
          {cellColumns.map((column, columnIndex) => (
            <td
              key={`${column.name}-${columnIndex}`}
              className={`fi-ta-summary-cell${
                column.alignment && column.alignment !== 'start'
                  ? ` fi-align-${column.alignment}`
                  : ''
              }`}
            >
              {summariesForCell(column, scope).map(({ column: leaf, def }, index) => (
                <div
                  key={`${leaf.name}-${def.kind}-${index}`}
                  className={
                    def.kind === 'range'
                      ? 'fi-ta-range-summary'
                      : def.kind === 'values'
                        ? 'fi-ta-values-summary'
                        : 'fi-ta-text-summary'
                  }
                >
                  <span className="fi-ta-summary-label">
                    {def.label ?? SUMMARY_LABELS[def.kind]}
                  </span>
                  <span className="fi-ta-summary-value">
                    {summarize(leaf, def, scopeRecords)}
                  </span>
                </div>
              ))}
            </td>
          ))}
          {hasRecordActions && <td className="fi-ta-summary-cell" />}
        </tr>
      </Fragment>
    );
  };

  const renderRecordCheckbox = (record: Row) => {
    const id = recordId(record);
    const checked = selectedSet.has(id);
    const disabled =
      !isSelectable(record) || (!checked && atSelectionLimit);
    return (
      <InputCheckbox
        checked={checked}
        disabled={disabled}
        aria-label="Select record"
        onChange={(event) =>
          toggleRecordSelection(record, event.target.checked)
        }
        onClick={(event) => event.stopPropagation()}
      />
    );
  };

  const renderReorderHandle = (record: Row) => (
    <button
      type="button"
      className="fi-ta-reorder-handle"
      aria-label="Reorder record"
      title="Reorder record"
      onMouseDown={() => setDragArmedId(recordId(record))}
      onClick={(event) => event.stopPropagation()}
    >
      {/* TODO-VERIFY reorder handle icon */}
      <Icon name="bars-3" size="sm" />
    </button>
  );

  const rowDragProps = (record: Row) => {
    const id = recordId(record);
    if (!showReorderHandle) return {};
    return {
      draggable: dragArmedId === id,
      onDragStart: (event: DragEvent) => {
        setDragId(id);
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', id);
      },
      onDragOver: (event: DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        if (dragId && dragId !== id) {
          setDragOverId(id);
          // Smooth: live reorder while dragging; siblings FLIP-slide
          // to their new slots, dragged row lifts (CSS shadow).
          if (smoothMotion()) {
            const rows = Array.from(
              document.querySelectorAll<HTMLElement>('.fi-ta-row[data-record-id]'),
            );
            const before = new Map(
              rows.map((row) => [
                row.dataset.recordId as string,
                row.getBoundingClientRect().top,
              ]),
            );
            setOrderedRecords((current) => {
              const from = current.findIndex((r) => recordId(r) === dragId);
              const to = current.findIndex((r) => recordId(r) === id);
              if (from === -1 || to === -1 || from === to) return current;
              const next = [...current];
              const [moved] = next.splice(from, 1);
              next.splice(to, 0, moved);
              return next;
            });
            requestAnimationFrame(() => {
              document
                .querySelectorAll<HTMLElement>('.fi-ta-row[data-record-id]')
                .forEach((row) => {
                  const prevTop = before.get(row.dataset.recordId as string);
                  if (prevTop === undefined || typeof row.animate !== 'function') return;
                  const dy = prevTop - row.getBoundingClientRect().top;
                  if (dy !== 0) {
                    row.animate(
                      [
                        { transform: `translateY(${dy}px)` },
                        { transform: 'translateY(0)' },
                      ],
                      { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
                    );
                  }
                });
            });
          }
        }
      },
      onDrop: (event: DragEvent) => {
        event.preventDefault();
        if (smoothMotion() && dragId) {
          lastEmittedOrderRef.current = orderedRecords.map(recordId);
          onReorder?.(orderedRecords);
        } else {
          handleDrop(id);
        }
        clearDrag();
      },
      onDragEnd: clearDrag,
    };
  };

  const renderRecordRow = (record: Row, index: number, extraClass = '') => {
    const id = recordId(record);
    const classes = [
      'fi-ta-row',
      striped && index % 2 === 1 ? 'fi-striped' : '',
      selectedSet.has(id) ? 'fi-selected' : '',
      onRecordClick || recordUrl ? 'fi-clickable' : '',
      dragId === id ? 'fi-dragging' : '',
      dragOverId === id ? 'fi-drag-over' : '',
      recordClasses?.(record) ?? '',
      extraClass,
    ]
      .filter(Boolean)
      .join(' ');
    return (
      <tr
        key={extraClass ? `exit-${id}` : id}
        data-record-id={id}
        className={classes}
        onClick={(event) => handleRecordClick(record, event)}
        {...rowDragProps(record)}
      >
        {showReorderHandle && (
          <td className="fi-ta-reorder-cell">{renderReorderHandle(record)}</td>
        )}
        {selectable && (
          <td className="fi-ta-checkbox-cell">
            {renderRecordCheckbox(record)}
          </td>
        )}
        {cellColumns.map((column, columnIndex) => (
          <td
            key={`${column.name}-${columnIndex}`}
            data-label={columnLabel(column)}
            className={`fi-ta-cell${
              column.alignment && column.alignment !== 'start'
                ? ` fi-align-${column.alignment}`
                : ''
            }${column.wrap ? ' fi-wrap' : ''}${
              isLayoutColumn(column) ? ' fi-ta-layout-cell' : ''
            }`}
            style={column.width ? { width: column.width } : undefined}
          >
            {renderCell(column, record)}
          </td>
        ))}
        {hasRecordActions && (
          <td className="fi-ta-actions-cell">
            <div className="fi-ta-actions">
              {renderActions(recordActions ?? [], record, 'record')}
            </div>
          </td>
        )}
      </tr>
    );
  };

  const renderGroupHeaderRow = (bucket: GroupBucket) => {
    if (!activeGroup) return null;
    const collapsed = isGroupCollapsed(bucket.key);
    const title =
      activeGroup.getTitle?.(bucket.value, bucket.records) ??
      (stringifyValue(bucket.value) || '—');
    const groupDescription = activeGroup.getDescription?.(
      bucket.value,
      bucket.records
    );
    const selectableGroupRecords = bucket.records.filter(isSelectable);
    const selectedGroupCount = selectableGroupRecords.filter((record) =>
      selectedSet.has(recordId(record))
    ).length;

    const headingContent = (
      <>
        <span className="fi-ta-group-heading">{title}</span>
        {groupDescription && (
          <span className="fi-ta-group-description">{groupDescription}</span>
        )}
        {activeGroup.collapsible && (
          <Icon
            name="chevron-down"
            size="sm"
            className="fi-ta-group-collapse-icon"
          />
        )}
      </>
    );

    return (
      <tr key={`group-${bucket.key}`} className="fi-ta-group-header-row">
        <td className="fi-ta-group-header-cell" colSpan={totalColumnCount}>
          <div className="fi-ta-group-header-wrap">
            {selectable && (
              <InputCheckbox
                checked={
                  selectableGroupRecords.length > 0 &&
                  selectedGroupCount === selectableGroupRecords.length
                }
                indeterminate={
                  selectedGroupCount > 0 &&
                  selectedGroupCount < selectableGroupRecords.length
                }
                disabled={selectableGroupRecords.length === 0}
                aria-label="Select group records"
                onChange={(event) =>
                  toggleRecordsSelection(bucket.records, event.target.checked)
                }
              />
            )}
            {activeGroup.collapsible ? (
              <button
                type="button"
                className={`fi-ta-group-header${collapsed ? ' fi-collapsed' : ''}`}
                aria-expanded={!collapsed}
                onClick={() =>
                  setCollapsedOverrides((previous) => ({
                    ...previous,
                    [bucket.key]: !collapsed,
                  }))
                }
              >
                {headingContent}
              </button>
            ) : (
              <div className="fi-ta-group-header">{headingContent}</div>
            )}
          </div>
        </td>
      </tr>
    );
  };

  /* ------------------------------ thead ------------------------------ */

  const toggleSort = (column: ColumnDef<Row>) => {
    if (sortColumn === column.name) {
      setSortDirection((previous) => (previous === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column.name);
      setSortDirection('asc');
    }
    setPage(1);
  };

  const headerCellContent = (column: ColumnDef<Row>): ReactNode => {
    const label =
      isLayoutColumn(column) && !column.label ? '' : columnLabel(column);
    if (!column.sortable || isLayoutColumn(column)) {
      return (
        <>
          {label}
          {column.description && (
            <span className="fi-ta-header-cell-description">
              {column.description}
            </span>
          )}
        </>
      );
    }
    const isSorted = sortColumn === column.name;
    return (
      <button
        type="button"
        className="fi-ta-header-cell-sort-btn"
        onClick={() => toggleSort(column)}
        aria-label={`Sort by ${label}`}
      >
        <span>
          {label}
          {column.description && (
            <span className="fi-ta-header-cell-description">
              {column.description}
            </span>
          )}
        </span>
        {isSorted && (
          <Icon
            name={sortDirection === 'asc' ? 'chevron-up' : 'chevron-down'}
            size="sm"
            className="fi-ta-sort-icon"
          />
        )}
      </button>
    );
  };

  const renderHeaderCell = (
    column: ColumnDef<Row>,
    rowSpan?: number,
    keySuffix = ''
  ) => (
    <th
      key={`${column.name}${keySuffix}`}
      scope="col"
      rowSpan={rowSpan}
      aria-sort={
        sortColumn === column.name
          ? sortDirection === 'asc'
            ? 'ascending'
            : 'descending'
          : undefined
      }
      className={`fi-ta-header-cell${
        column.alignment && column.alignment !== 'start'
          ? ` fi-align-${column.alignment}`
          : ''
      }`}
      style={column.width ? { width: column.width } : undefined}
    >
      {headerCellContent(column)}
    </th>
  );

  const leadingHeaderCells = (rowSpan?: number): ReactNode => (
    <>
      {showReorderHandle && (
        <th
          scope="col"
          rowSpan={rowSpan}
          className="fi-ta-header-cell fi-ta-reorder-header-cell"
          aria-label="Reorder"
        />
      )}
      {selectable && (
        <th
          scope="col"
          rowSpan={rowSpan}
          className="fi-ta-header-cell fi-ta-checkbox-header-cell"
        >
          <InputCheckbox
            checked={pageCheckboxChecked}
            indeterminate={pageCheckboxIndeterminate}
            disabled={selectablePageRecords.length === 0}
            aria-label="Select all records on this page"
            onChange={(event) =>
              toggleRecordsSelection(pageRecords, event.target.checked)
            }
          />
        </th>
      )}
    </>
  );

  const individualSearchLeaf = (
    column: ColumnDef<Row>
  ): ColumnDef<Row> | undefined => {
    if (column.individuallySearchable) return column;
    if (isLayoutColumn(column)) {
      return leafColumns([column]).find(
        (leaf) => leaf.individuallySearchable
      );
    }
    return undefined;
  };

  const layoutOnly =
    cellColumns.length > 0 &&
    cellColumns.every((column) => isLayoutColumn(column)) &&
    individuallySearchableLeaves.length === 0;
  const tableHead = layoutOnly ? null : (
    <thead>
      {hasColumnGroupRow ? (
        <>
          <tr>
            {leadingHeaderCells(2)}
            {visibleColumns.map((column, columnIndex) =>
              column.kind === 'column-group' && column.columns?.length ? (
                <th
                  key={`${column.name}-${columnIndex}`}
                  scope="colgroup"
                  colSpan={expandColumnGroups(column.columns).length}
                  className="fi-ta-header-cell fi-ta-column-group-header-cell"
                >
                  {columnLabel(column)}
                </th>
              ) : (
                renderHeaderCell(column, 2, `-${columnIndex}`)
              )
            )}
            {hasRecordActions && (
              <th
                scope="col"
                rowSpan={2}
                className="fi-ta-header-cell fi-ta-actions-header-cell"
                aria-label="Actions"
              />
            )}
          </tr>
          <tr>
            {visibleColumns.flatMap((column) =>
              column.kind === 'column-group' && column.columns?.length
                ? expandColumnGroups(column.columns).map((child, childIndex) =>
                    renderHeaderCell(child, undefined, `-${childIndex}`)
                  )
                : []
            )}
          </tr>
        </>
      ) : (
        <tr>
          {leadingHeaderCells()}
          {cellColumns.map((column, columnIndex) =>
            renderHeaderCell(column, undefined, `-${columnIndex}`)
          )}
          {hasRecordActions && (
            <th
              scope="col"
              className="fi-ta-header-cell fi-ta-actions-header-cell"
              aria-label="Actions"
            />
          )}
        </tr>
      )}
      {individuallySearchableLeaves.length > 0 && (
        <tr className="fi-ta-individual-search-row">
          {leadingCellCount > 0 && (
            <td
              className="fi-ta-individual-search-cell"
              colSpan={leadingCellCount}
            />
          )}
          {cellColumns.map((column, columnIndex) => {
            const leaf = individualSearchLeaf(column);
            return (
              <td key={`${column.name}-${columnIndex}`} className="fi-ta-individual-search-cell">
                {leaf && (
                  <InputWrapper>
                    <Input
                      type="search"
                      placeholder="Search"
                      aria-label={`Search ${columnLabel(leaf)}`}
                      value={columnSearchInput[leaf.name] ?? ''}
                      onChange={(event) =>
                        setColumnSearchInput((previous) => ({
                          ...previous,
                          [leaf.name]: event.target.value,
                        }))
                      }
                    />
                  </InputWrapper>
                )}
              </td>
            );
          })}
          {hasRecordActions && <td className="fi-ta-individual-search-cell" />}
        </tr>
      )}
    </thead>
  );

  /* ------------------------- empty / loading ------------------------- */

  const emptyStateContent = (
    <EmptyState
      contained={false}
      heading={
        emptyState?.heading ??
        (isFiltered ? 'No records found' : 'No records')
      }
      description={
        emptyState?.description ??
        (isFiltered
          ? 'Try adjusting your search or filters.'
          : undefined)
      }
      // TODO-VERIFY default empty-state icon
      icon={emptyState?.icon ?? 'circle-stack'}
      footer={
        emptyState?.actions && emptyState.actions.length > 0 ? (
          <div className="fi-ta-toolbar-actions">
            {renderActions(emptyState.actions)}
          </div>
        ) : undefined
      }
    />
  );

  const skeletonRows = Array.from({ length: 5 }, (_, rowIndex) => (
    <tr key={`skeleton-${rowIndex}`} className="fi-ta-row" aria-hidden="true">
      {leadingCellCount > 0 && (
        <td className="fi-ta-cell" colSpan={leadingCellCount} />
      )}
      {cellColumns.map((column, columnIndex) => (
        <td key={`${column.name}-${columnIndex}`} className="fi-ta-cell">
          <span
            className="fi-ta-skeleton-bar"
            data-testid="table-skeleton-bar"
            style={{ width: `${55 + ((rowIndex + columnIndex) % 4) * 12}%` }}
          />
        </td>
      ))}
      {hasRecordActions && <td className="fi-ta-cell" />}
    </tr>
  ));

  const showSkeleton = isLoading && pageRecords.length === 0;

  /* ------------------------------ tbody ------------------------------ */

  const displayRows: { record: Row; index: number; exiting?: boolean }[] =
    exitingRows.length > 0
      ? [
          ...pageRecords.map((record, index) => ({ record, index })),
          ...exitingRows.map(({ record, index }) => ({
            record,
            index,
            exiting: true,
          })),
        ].sort((a, b) => a.index - b.index)
      : pageRecords.map((record, index) => ({ record, index }));

  const tableBody = (
    <tbody key={smoothMotion() ? `search-${search}` : 'tbody'}>
      {showSkeleton ? (
        <>
          <tr>
            <td className="fi-ta-cell" colSpan={totalColumnCount}>
              <span className="fi-ta-loading-indicator">
                <LoadingIndicator size="sm" />
                Loading…
              </span>
            </td>
          </tr>
          {skeletonRows}
        </>
      ) : pageRecords.length === 0 ? (
        <tr>
          <td className="fi-ta-empty-state-cell" colSpan={totalColumnCount}>
            {emptyStateContent}
          </td>
        </tr>
      ) : groupBuckets ? (
        groupBuckets.map((bucket) => (
          <Fragment key={bucket.key}>
            {renderGroupHeaderRow(bucket)}
            {!isGroupCollapsed(bucket.key) && (
              <>
                {bucket.records.map((record, index) =>
                  renderRecordRow(record, index)
                )}
                {summaryScopesPresent.map((scope) =>
                  renderSummaryRow(
                    scope,
                    scope === 'page'
                      ? bucket.records
                      : filteredRecords.filter(
                          (record) =>
                            activeGroup &&
                            stringifyValue(
                              getPathValue(record, activeGroup.name)
                            ) === bucket.key
                        ),
                    `group-${bucket.key}`,
                    summaryScopesPresent.length > 1
                  )
                )}
              </>
            )}
          </Fragment>
        ))
      ) : (
        displayRows.map(({ record, index, exiting }) =>
          renderRecordRow(record, index, exiting ? 'fi-ta-row-exit' : '')
        )
      )}
    </tbody>
  );

  const tableFoot =
    !showSkeleton && pageRecords.length > 0 && summaryScopesPresent.length > 0 ? (
      <tfoot>
        {summaryScopesPresent.map((scope) =>
          renderSummaryRow(
            scope,
            scope === 'page' ? pageRecords : filteredRecords,
            'tfoot',
            summaryScopesPresent.length > 1
          )
        )}
      </tfoot>
    ) : null;

  /* --------------------------- content grid -------------------------- */

  const renderRecordCard = (record: Row) => {
    const id = recordId(record);
    return (
      <article
        key={id}
        className={`fi-ta-record-card${
          selectedSet.has(id) ? ' fi-selected' : ''
        }${onRecordClick || recordUrl ? ' fi-clickable' : ''}${
          dragId === id ? ' fi-dragging' : ''
        }${dragOverId === id ? ' fi-drag-over' : ''}${
          recordClasses?.(record) ? ` ${recordClasses(record)}` : ''
        }`}
        onClick={(event) => handleRecordClick(record, event)}
        {...rowDragProps(record)}
      >
        {(selectable || showReorderHandle || hasRecordActions) && (
          <div className="fi-ta-record-card-header">
            {showReorderHandle && renderReorderHandle(record)}
            {selectable && renderRecordCheckbox(record)}
            {hasRecordActions && (
              <div className="fi-ta-actions" style={{ marginInlineStart: 'auto' }}>
                {renderActions(recordActions ?? [], record, 'record')}
              </div>
            )}
          </div>
        )}
        <div className="fi-ta-record-card-cells">
          {cellColumns.map((column, columnIndex) => (
            <div key={`${column.name}-${columnIndex}`} className="fi-ta-record-card-cell">
              {(!isLayoutColumn(column) || column.label) && (
                <span className="fi-ta-record-card-cell-label">
                  {columnLabel(column)}
                </span>
              )}
              <div>{renderCell(column, record)}</div>
            </div>
          ))}
        </div>
      </article>
    );
  };

  const gridSummary =
    summaryScopesPresent.length > 0 && pageRecords.length > 0 ? (
      <div className="fi-ta-grid-summary">
        {summaryScopesPresent.flatMap((scope) =>
          cellColumns.flatMap((column) =>
            summariesForCell(column, scope).map(({ column: leaf, def }, index) => (
              <div
                key={`${scope}-${leaf.name}-${def.kind}-${index}`}
                className="fi-ta-text-summary"
              >
                <span className="fi-ta-summary-label">
                  {columnLabel(leaf)} — {def.label ?? SUMMARY_LABELS[def.kind]}
                  {summaryScopesPresent.length > 1
                    ? scope === 'page'
                      ? ' (page)'
                      : ' (all)'
                    : ''}
                </span>
                <span className="fi-ta-summary-value">
                  {summarize(
                    leaf,
                    def,
                    scope === 'page' ? pageRecords : filteredRecords
                  )}
                </span>
              </div>
            ))
          )
        )}
      </div>
    ) : null;

  const gridContent = (
    <>
      {showSkeleton ? (
        <div
          className="fi-ta-content-grid"
          style={{ '--fi-ta-grid-cols': contentGrid } as CSSProperties}
        >
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="fi-ta-record-card" aria-hidden="true">
              <span className="fi-ta-skeleton-bar" data-testid="table-skeleton-bar" style={{ width: '70%' }} />
              <span className="fi-ta-skeleton-bar" data-testid="table-skeleton-bar" style={{ width: '45%' }} />
              <span className="fi-ta-skeleton-bar" data-testid="table-skeleton-bar" style={{ width: '85%' }} />
            </div>
          ))}
        </div>
      ) : pageRecords.length === 0 ? (
        emptyStateContent
      ) : groupBuckets ? (
        groupBuckets.map((bucket) => (
          <Fragment key={bucket.key}>
            <div className="fi-ta-grid-group-heading">
              {activeGroup?.collapsible ? (
                <button
                  type="button"
                  className={`fi-ta-group-header${
                    isGroupCollapsed(bucket.key) ? ' fi-collapsed' : ''
                  }`}
                  aria-expanded={!isGroupCollapsed(bucket.key)}
                  onClick={() =>
                    setCollapsedOverrides((previous) => ({
                      ...previous,
                      [bucket.key]: !isGroupCollapsed(bucket.key),
                    }))
                  }
                >
                  <span className="fi-ta-group-heading">
                    {activeGroup.getTitle?.(bucket.value, bucket.records) ??
                      (stringifyValue(bucket.value) || '—')}
                  </span>
                  <Icon
                    name="chevron-down"
                    size="sm"
                    className="fi-ta-group-collapse-icon"
                  />
                </button>
              ) : (
                <div className="fi-ta-group-header">
                  <span className="fi-ta-group-heading">
                    {activeGroup?.getTitle?.(bucket.value, bucket.records) ??
                      (stringifyValue(bucket.value) || '—')}
                  </span>
                </div>
              )}
            </div>
            {!isGroupCollapsed(bucket.key) && (
              <div
                className="fi-ta-content-grid"
                style={{ '--fi-ta-grid-cols': contentGrid } as CSSProperties}
              >
                {bucket.records.map(renderRecordCard)}
              </div>
            )}
          </Fragment>
        ))
      ) : (
        <div
          className="fi-ta-content-grid"
          style={{ '--fi-ta-grid-cols': contentGrid } as CSSProperties}
        >
          {pageRecords.map(renderRecordCard)}
        </div>
      )}
      {gridSummary}
    </>
  );

  /* --------------------------- header / toolbar ---------------------- */

  const hasHeader = Boolean(
    heading || description || (headerActions && headerActions.length > 0)
  );

  // Even a single defined group (Orders "Order date") is user-selectable.
  const showGroupSelector = Boolean(groups && groups.length > 0);
  // AboveContentCollapsible: collapsed state is just the funnel icon
  // in the toolbar (official); the panel expands above the content.
  // AboveContent (non-collapsible) always shows its panel, no trigger.
  const showFiltersTrigger =
    hasFilters && filtersLayout !== 'above-content' && filtersLayout !== 'below-content' && filtersLayout !== 'hidden';
  const hasToolbar = Boolean(
    showGroupSelector ||
      (toolbarActions && toolbarActions.length > 0) ||
      showSearch ||
      showFiltersTrigger ||
      showColumnManager ||
      reorderable ||
      (isLoading && pageRecords.length > 0)
  );

  // TODO-VERIFY trigger icons (funnel / view-columns / arrows-up-down)
  // Inside <Dropdown> the wrapper owns toggling (onOpenChange syncs the
  // deferred-filter draft); standalone triggers get an explicit handler.
  const filtersTriggerButton = (onClick?: () => void) => (
    <IconButton
      icon="o-funnel"
      label="Filters"
      color="gray"
      badge={
        <span className="fi-ta-filter-count">{filterCount}</span>
      }
      onClick={onClick}
    />
  );

  const columnManagerTriggerButton = (onClick?: () => void) => (
    <IconButton
      icon="view-columns"
      label="Columns"
      color="gray"
      className="fi-ta-column-manager-trigger"
      onClick={onClick}
    />
  );

  const toolbar = hasToolbar ? (
    <div className="fi-ta-header-toolbar">
      <div className="fi-ta-toolbar-start">
        {showGroupSelector && (
          <div className="fi-ta-grouping-settings">
            <span className="fi-ta-grouping-label">Group by</span>
            <InputWrapper>
              <InputSelect
                aria-label="Group by"
                value={groupName ?? ''}
                onChange={(event) => {
                  setGroupName(event.target.value || undefined);
                  setPage(1);
                }}
              >
                <option value="">No grouping</option>
                {(groups ?? []).map((group) => (
                  <option key={group.name} value={group.name}>
                    {group.label ??
                      columnLabel({ name: group.name } as ColumnDef<Row>)}
                  </option>
                ))}
              </InputSelect>
            </InputWrapper>
            {activeGroup && (
              <InputWrapper>
                <InputSelect
                  aria-label="Group direction"
                  value={groupDirection}
                  onChange={(event) =>
                    setGroupDirection(event.target.value as 'asc' | 'desc')
                  }
                >
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </InputSelect>
              </InputWrapper>
            )}
          </div>
        )}
        {toolbarActions && toolbarActions.length > 0 && (
          <div className="fi-ta-toolbar-actions">
            {renderActions(toolbarActions)}
          </div>
        )}
      </div>
      <div className="fi-ta-toolbar-end">
        {isLoading && pageRecords.length > 0 && (
          <span className="fi-ta-loading-indicator">
            <LoadingIndicator size="sm" />
          </span>
        )}
        {showSearch && (
          <div className="fi-ta-search-field" data-testid="table-search">
            <InputWrapper
              prefixIcon="o-magnifying-glass"
              inlinePrefix
              suffixActions={
                searchInput ? (
                  <IconButton
                    icon="x-mark"
                    label="Clear search"
                    size="xs"
                    onClick={clearSearch}
                  />
                ) : undefined
              }
            >
              <Input
                type="search"
                inlinePrefix
                aria-label="Search"
                placeholder={searchPlaceholder?.trim() ? searchPlaceholder : 'Search'}
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </InputWrapper>
          </div>
        )}
        {showFiltersTrigger &&
          (filtersLayout === 'dropdown' ? (
            <Dropdown
              trigger={filtersTriggerButton()}
              placement="bottom-end"
              width="xs"
              maxHeight="32rem"
              menu={false}
              open={filtersOpen}
              onOpenChange={(open) => {
                if (open) setDraftFilterState(filterState);
                setFiltersOpen(open);
              }}
            >
              <div className="fi-ta-filters-panel">{filtersForm}</div>
            </Dropdown>
          ) : (
            filtersTriggerButton(() => {
              if (filtersLayout === 'modal') {
                openFilters();
              } else {
                setDraftFilterState(filterState);
                setFiltersOpen((previous) => !previous);
              }
            })
          ))}
        {showColumnManager &&
          (columnManagerLayout === 'dropdown' ? (
            <Dropdown
              trigger={columnManagerTriggerButton()}
              placement="bottom-end"
              width="md"
              maxHeight="32rem"
              menu={false}
              open={columnManagerOpen}
              onOpenChange={setColumnManagerOpen}
            >
              {columnManagerPanel}
            </Dropdown>
          ) : (
            columnManagerTriggerButton(() =>
              setColumnManagerOpen((previous) => !previous)
            )
          ))}
        {reorderable && (
          <IconButton
            icon="arrows-up-down"
            label={reordering ? 'Stop reordering' : 'Reorder records'}
            className={reordering ? 'fi-active' : ''}
            onClick={() => {
              setReordering((previous) => !previous);
              clearDrag();
            }}
          />
        )}
      </div>
    </div>
  ) : null;

  /* ------------------------------ indicator bars --------------------- */

  const filterIndicatorsBar =
    indicators.length > 0 || hasActiveSearch ? (
      <div className="fi-ta-filter-indicators">
        <span className="fi-ta-indicators-label">Active filters</span>
        {hasActiveSearch && (
          <span className="fi-ta-filter-indicator">
            Search: “{search.trim()}”
            <button
              type="button"
              className="fi-ta-filter-indicator-remove"
              aria-label="Remove search"
              onClick={clearSearch}
            >
              <Icon name="x-mark" size="xs" />
            </button>
          </span>
        )}
        {indicators.map((indicator, index) => (
          <span key={`${indicator.label}-${index}`} className="fi-ta-filter-indicator">
            {indicator.label}
            <button
              type="button"
              className="fi-ta-filter-indicator-remove"
              aria-label={`Remove filter ${indicator.label}`}
              onClick={indicator.onRemove}
            >
              <Icon name="x-mark" size="xs" />
            </button>
          </span>
        ))}
        {indicators.length + (hasActiveSearch ? 1 : 0) > 1 && (
          <button
            type="button"
            className="fi-ta-indicator-link"
            onClick={removeAllIndicators}
          >
            Remove all
          </button>
        )}
      </div>
    ) : null;

  const selectionBar =
    selectable && selectedIds.length > 0 ? (
      <div className="fi-ta-selection-indicator">
        <span className="fi-ta-selection-indicator-label">
          {selectedIds.length}{' '}
          {selectedIds.length === 1 ? 'record' : 'records'} selected
        </span>
        {selectedIds.length < matchingSelectableIds.length && (
          <button
            type="button"
            className="fi-ta-indicator-link"
            onClick={selectAllMatching}
          >
            Select all {matchingSelectableIds.length} records
          </button>
        )}
        <button
          type="button"
          className="fi-ta-indicator-link"
          onClick={() => setSelectedIds([])}
        >
          Deselect all
        </button>
        {bulkActions && bulkActions.length > 0 && (
          <div className="fi-ta-selection-actions">
            {bulkActions.map((def, index) =>
              isActionGroup(def) ? (
                <BulkActionGroup
                  key={`${def.label ?? 'group'}-${index}`}
                  def={def}
                  records={selectedRecords}
                  selectedIds={selectedIds}
                />
              ) : (
                <BulkAction
                  key={`${def.name}-${index}`}
                  def={def}
                  records={selectedRecords}
                  selectedIds={selectedIds}
                  onDeselect={() => setSelectedIds([])}
                />
              )
            )}
          </div>
        )}
      </div>
    ) : null;

  const reorderBar = reordering ? (
    <div className="fi-ta-reorder-indicator">
      <span className="fi-ta-reorder-indicator-label">
        Drag records to reorder them
      </span>
      <button
        type="button"
        className="fi-ta-indicator-link"
        onClick={() => {
          setReordering(false);
          clearDrag();
        }}
      >
        Done
      </button>
    </div>
  ) : null;

  /* --------------------------- filters region ------------------------ */

  const inlineFilters = (position: 'above' | 'below') => {
    const collapsible =
      position === 'above' && filtersLayout === 'above-content-collapsible';
    // Collapsed AboveContentCollapsible shows no bar at all — only the
    // funnel trigger in the toolbar.
    if (collapsible && !filtersOpen) return null;
    return (
      <div
        className={`fi-ta-filters${
          position === 'below' ? ' fi-ta-filters-below-content' : ''
        }`}
        data-testid={position === 'above' ? 'filters-panel-above' : undefined}
      >
        <div className="fi-ta-filters-header">
          <h3 className="fi-ta-filters-heading">Filters</h3>
          <button
            type="button"
            className="fi-ta-filters-reset"
            onClick={resetFilters}
          >
            Reset
          </button>
        </div>
        <div className="fi-ta-filters-body">
          {renderFiltersForm(position === 'above')}
        </div>
      </div>
    );
  };

  const sideFilters = (position: 'before' | 'after') => (
    <aside
      className={`fi-ta-filters-side fi-ta-filters-${position}-content`}
      aria-label="Filters"
    >
      <h3 className="fi-ta-filters-heading">Filters</h3>
      {filtersForm}
    </aside>
  );

  const isSideLayout =
    filtersLayout === 'before-content' || filtersLayout === 'after-content';

  /* ------------------------------ pagination ------------------------- */

  const numericPageOptions = pageSizeOptions.filter(
    (option): option is number => typeof option === 'number'
  );
  const hasAllPageOption = pageSizeOptions.includes('all');

  const paginationFooter =
    paginated && !reordering && total > 0 ? (
      <div className="fi-ta-pagination-ctn">
        <Pagination
          page={safePage}
          pageCount={pageCount}
          total={total}
          perPage={perPage === 'all' ? Math.max(total, 1) : perPage}
          pageOptions={hasAllPageOption ? [] : numericPageOptions}
          // Cursor mode is emulated client-side as prev/next only.
          // TODO-VERIFY cursor semantics against the original.
          simple={paginationMode !== 'default'}
          loading={isLoading}
          onPageChange={setPage}
          onPerPageChange={
            hasAllPageOption
              ? undefined
              : (next) => {
                  setPerPage(next);
                  setPage(1);
                }
          }
        />
        {hasAllPageOption && (
          <div className="fi-ta-per-page-select">
            <InputWrapper prefix="Per page">
              <InputSelect
                aria-label="Records per page"
                value={String(perPage)}
                onChange={(event) => {
                  setPerPage(
                    event.target.value === 'all'
                      ? 'all'
                      : Number(event.target.value)
                  );
                  setPage(1);
                }}
              >
                {pageSizeOptions.map((option) => (
                  <option key={String(option)} value={String(option)}>
                    {option === 'all' ? 'All' : option}
                  </option>
                ))}
              </InputSelect>
            </InputWrapper>
          </div>
        )}
      </div>
    ) : null;

  /* ------------------------------ assembly --------------------------- */

  const content = contentGrid ? (
    <div
      className={
        isLoading && pageRecords.length > 0 ? 'fi-ta-content-pulse' : ''
      }
    >
      {gridContent}
    </div>
  ) : (
    <div
      ref={contentCtnRef}
      className={`fi-ta-content-ctn${
        isLoading && pageRecords.length > 0 ? ' fi-ta-content-pulse' : ''
      }`}
    >
      <table className="fi-ta-table">
        {tableHead}
        {tableBody}
        {tableFoot}
      </table>
    </div>
  );

  const main = (
    <>
      {hasHeader && (
        <div className="fi-ta-header">
          <div>
            {heading && <h2 className="fi-ta-header-heading">{heading}</h2>}
            {description && (
              <p className="fi-ta-header-description">{description}</p>
            )}
          </div>
          {headerActions && headerActions.length > 0 && (
            <div className="fi-ta-header-actions">
              {renderActions(headerActions)}
            </div>
          )}
        </div>
      )}
      {toolbar}
      {serverError && (
        <div className="fi-ta-data-error" role="alert">
          <span>{serverError}</span>
          <button
            type="button"
            className="fi-ta-data-error-retry"
            onClick={() => setServerReloadTick((tick) => tick + 1)}
          >
            Retry
          </button>
        </div>
      )}
      {hasFilters &&
        (filtersLayout === 'above-content' ||
          filtersLayout === 'above-content-collapsible') &&
        inlineFilters('above')}
      {filterIndicatorsBar}
      {selectionBar}
      {reorderBar}
      {content}
      {hasFilters &&
        filtersLayout === 'below-content' &&
        inlineFilters('below')}
      {paginationFooter}
    </>
  );

  const containerClasses = [
    'fi-ta-ctn',
    isLoading ? 'fi-loading' : '',
    stackedOnMobile && !contentGrid ? 'fi-ta-stacked-on-mobile' : '',
    isSideLayout && hasFilters ? 'fi-ta-has-side-filters' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={containerClasses} aria-busy={isLoading || undefined}>
      {isSideLayout && hasFilters && filtersLayout === 'before-content' && (
        <>
          {filtersOpen && sideFilters('before')}
          <div className="fi-ta-main">{main}</div>
        </>
      )}
      {isSideLayout && hasFilters && filtersLayout === 'after-content' && (
        <>
          <div className="fi-ta-main">{main}</div>
          {filtersOpen && sideFilters('after')}
        </>
      )}
      {(!isSideLayout || !hasFilters) && main}

      {hasFilters && filtersLayout === 'modal' && (
        <Modal
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          heading="Filters"
          width="lg"
        >
          {filtersForm}
        </Modal>
      )}
      {showColumnManager && columnManagerLayout === 'modal' && (
        <Modal
          open={columnManagerOpen}
          onClose={() => setColumnManagerOpen(false)}
          width="md"
        >
          {columnManagerPanel}
        </Modal>
      )}
    </div>
  );
}
