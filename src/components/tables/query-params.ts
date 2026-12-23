/**
 * Table query <-> URL search params.
 *
 * Keys mirror Filament's Livewire URL bindings (tableSearch,
 * tableColumnSearches, tableFilters, tableSortColumn,
 * tableSortDirection, tableGrouping, tableGroupingDirection) plus
 * page / perPage for the paginator, so a shared/refreshed URL
 * restores the same table state the official demo restores.
 * Defaults are omitted to keep URLs clean.
 */

import type { FilterState, TableQueryState } from './types';

export const TABLE_QUERY_PARAM_KEYS = [
  'tableSearch',
  'tableColumnSearches',
  'tableFilters',
  'tableSortColumn',
  'tableSortDirection',
  'tableGrouping',
  'tableGroupingDirection',
  'page',
  'perPage',
] as const;

function parseJsonRecord(raw: string | null): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

/** Serialize query state into params, preserving unrelated params. */
export function tableQueryToSearchParams(
  query: TableQueryState,
  existing?: URLSearchParams | string,
): URLSearchParams {
  const params = new URLSearchParams(
    existing instanceof URLSearchParams ? existing.toString() : existing,
  );
  for (const key of TABLE_QUERY_PARAM_KEYS) params.delete(key);

  if (query.search.trim()) params.set('tableSearch', query.search);
  const columnSearch = Object.fromEntries(
    Object.entries(query.columnSearch).filter(([, term]) => term.trim()),
  );
  if (Object.keys(columnSearch).length > 0) {
    params.set('tableColumnSearches', JSON.stringify(columnSearch));
  }
  const filters = Object.fromEntries(
    Object.entries(query.filters).filter(
      ([, value]) =>
        value !== undefined &&
        value !== null &&
        value !== '' &&
        !(Array.isArray(value) && value.length === 0),
    ),
  );
  if (Object.keys(filters).length > 0) {
    params.set('tableFilters', JSON.stringify(filters));
  }
  if (query.sortColumn) {
    params.set('tableSortColumn', query.sortColumn);
    if (query.sortDirection === 'desc') {
      params.set('tableSortDirection', 'desc');
    }
  }
  if (query.group) {
    params.set('tableGrouping', query.group);
    if (query.groupDirection === 'desc') {
      params.set('tableGroupingDirection', 'desc');
    }
  }
  if (query.page > 1) params.set('page', String(query.page));
  if (query.perPage !== 10) params.set('perPage', String(query.perPage));
  return params;
}

/** Parse params (or a query string) back into an initialQuery seed. */
export function parseTableQuerySearchParams(
  input: URLSearchParams | string,
): Partial<TableQueryState> {
  const params =
    input instanceof URLSearchParams
      ? input
      : new URLSearchParams(input.replace(/^\?/, ''));
  const query: Partial<TableQueryState> = {};

  const search = params.get('tableSearch') ?? params.get('search');
  if (search) query.search = search;

  const columnSearch = parseJsonRecord(params.get('tableColumnSearches'));
  const columnSearchStrings = Object.fromEntries(
    Object.entries(columnSearch).filter(
      (entry): entry is [string, string] => typeof entry[1] === 'string',
    ),
  );
  if (Object.keys(columnSearchStrings).length > 0) {
    query.columnSearch = columnSearchStrings;
  }

  const filters = parseJsonRecord(params.get('tableFilters'));
  if (Object.keys(filters).length > 0) {
    query.filters = filters as FilterState;
  }

  const sortColumn = params.get('tableSortColumn');
  if (sortColumn) {
    query.sortColumn = sortColumn;
    query.sortDirection =
      params.get('tableSortDirection') === 'desc' ? 'desc' : 'asc';
  }

  const group = params.get('tableGrouping');
  if (group) {
    query.group = group;
    query.groupDirection =
      params.get('tableGroupingDirection') === 'desc' ? 'desc' : 'asc';
  }

  const page = Number(params.get('page'));
  if (Number.isFinite(page) && page > 1) query.page = Math.floor(page);

  const perPageRaw = params.get('perPage');
  if (perPageRaw === 'all') query.perPage = 'all';
  else {
    const perPage = Number(perPageRaw);
    if (Number.isFinite(perPage) && perPage > 0) query.perPage = perPage;
  }
  return query;
}
