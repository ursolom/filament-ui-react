/**
 * Query helpers over normalised collections: filter / search / sort /
 * paginate, with soft-delete visibility (TrashedFilter semantics,
 * LOCALSTORAGE_CONTRACT.md §8). Pure functions; no DOM, no store coupling.
 */

export type TrashedMode = 'exclude' | 'include' | 'only';

export interface QueryOptions<T> {
  /** Predicate filter. */
  filter?: (row: T) => boolean;
  /** Exact-match field filters, e.g. { status: 'new', brandId: 'brand_1' }. */
  where?: Partial<Record<keyof T & string, unknown>>;
  /** Free-text search across `searchFields` (case-insensitive substring). */
  search?: string;
  searchFields?: Array<keyof T & string>;
  /** Sort by field, or a comparator. Default: createdAt ascending if present. */
  sortBy?: (keyof T & string) | ((a: T, b: T) => number);
  sortDir?: 'asc' | 'desc';
  /** 1-based page. Omit for all rows. */
  page?: number;
  perPage?: number;
  /** Soft-delete visibility; default 'exclude'. */
  trashed?: TrashedMode;
}

export interface QueryResult<T> {
  rows: T[];
  total: number;
  page: number;
  perPage: number;
  pageCount: number;
}

function isTrashed(row: unknown): boolean {
  return (
    typeof row === 'object' &&
    row !== null &&
    'deletedAt' in row &&
    (row as { deletedAt?: unknown }).deletedAt != null
  );
}

function compareValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return String(a).localeCompare(String(b));
}

export function queryCollection<T extends { id: string }>(
  source: Record<string, T> | readonly T[],
  options: QueryOptions<T> = {},
): QueryResult<T> {
  let rows: T[] = Array.isArray(source) ? [...source] : Object.values(source);

  const trashed = options.trashed ?? 'exclude';
  if (trashed === 'exclude') rows = rows.filter((r) => !isTrashed(r));
  else if (trashed === 'only') rows = rows.filter((r) => isTrashed(r));

  if (options.where) {
    for (const [field, value] of Object.entries(options.where)) {
      if (value === undefined) continue;
      rows = rows.filter((r) => (r as Record<string, unknown>)[field] === value);
    }
  }
  if (options.filter) rows = rows.filter(options.filter);

  const search = options.search?.trim().toLowerCase();
  if (search) {
    const fields = options.searchFields ?? [];
    rows = rows.filter((r) =>
      fields.some((field) => {
        const value = (r as Record<string, unknown>)[field];
        return value != null && String(value).toLowerCase().includes(search);
      }),
    );
  }

  const dir = options.sortDir === 'desc' ? -1 : 1;
  if (typeof options.sortBy === 'function') {
    const cmp = options.sortBy;
    rows.sort((a, b) => dir * cmp(a, b));
  } else if (options.sortBy) {
    const field = options.sortBy;
    rows.sort((a, b) =>
      dir * compareValues(
        (a as Record<string, unknown>)[field],
        (b as Record<string, unknown>)[field],
      ),
    );
  } else if (rows.length > 0 && 'createdAt' in rows[0]) {
    rows.sort((a, b) =>
      compareValues(
        (a as Record<string, unknown>).createdAt,
        (b as Record<string, unknown>).createdAt,
      ),
    );
  }

  const total = rows.length;
  const perPage = options.perPage ?? (total || 1);
  const pageCount = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, options.page ?? 1), pageCount);
  const start = (page - 1) * perPage;
  return { rows: rows.slice(start, start + perPage), total, page, perPage, pageCount };
}

/** Convenience: just the rows, unpaginated. */
export function listCollection<T extends { id: string }>(
  source: Record<string, T> | readonly T[],
  options: Omit<QueryOptions<T>, 'page' | 'perPage'> = {},
): T[] {
  return queryCollection(source, options).rows;
}
