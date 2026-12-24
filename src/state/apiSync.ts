/**
 * Resource API client for the Go backend — replaces the old
 * whole-envelope sync (`GET/PUT /api/state`, 461 KB for all 23
 * collections on every mount and every change).
 *
 * Reads are scoped and paginated:
 *   GET /api/collections/{name}?page&perPage&search&sort&dir&filter[field]=v
 *     -> { data, total, page, perPage, totalPages }
 *   GET /api/collections/{name}/{id}
 *   GET /api/stats          -> collection counts
 *   GET /api/notifications  -> database notifications
 * Nothing hydrates the whole store: callers (route loading in the
 * demo) fetch only what the current screen needs and the records are
 * merged into the store via `mergeCollection`/`mergeNotifications`.
 * Responses are cached in memory with a TTL and concurrent identical
 * requests are deduped, so revisiting a route within the TTL does
 * not refetch. A cache hit returns data without re-merging, so local
 * edits/deletes made since the fetch are never resurrected.
 *
 * Writes are per record: the client keeps a last-synced snapshot of
 * every collection (JSON per record) and, debounced after any store
 * change, diffs the store against it — new records POST, changed
 * records PATCH, removed records DELETE, each to
 * /api/collections/{name}[/{id}] with only that record as the body.
 * Local state is already optimistic; failures keep the snapshot
 * untouched and retry with backoff.
 *
 * Echo guard: server data is written into the snapshot *before* it
 * is merged into the store, and merges run under an `applying` flag
 * the subscription ignores, so a scoped load never bounces back as
 * a mutation. Records with a pending local edit/delete are preserved
 * across a merge (the snapshot still advances to the server copy,
 * so the pending diff is exactly what gets sent next flush).
 *
 * Failures are silent (offline/static deploys keep working from the
 * local seed + localStorage): reads resolve empty/local, writes
 * retry. Session, preferences and notification read/delete state
 * stay local — the API exposes no mutation endpoint for them.
 */

import type { Store } from './store';
import {
  COLLECTION_NAMES,
  type CollectionName,
  type DatabaseNotification,
  type EntityMap,
} from './types';

const DEFAULT_API_BASE =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_BASE) || '';

export const API_CACHE_TTL_MS = 30_000;
const DEFAULT_DEBOUNCE_MS = 600;
const FULL_COLLECTION_PER_PAGE = 100;

type AnyRecord = { id: string } & Record<string, unknown>;

export interface CollectionQuery {
  page?: number;
  perPage?: number;
  search?: string;
  sort?: string;
  dir?: 'asc' | 'desc';
  /** Sent as `filter[field]=value` query params. */
  filter?: Record<string, string | number | boolean | null | undefined>;
  /** Bypass the cache and refetch. */
  force?: boolean;
  /**
   * How fetched records enter the store: 'upsert' (default) merges
   * this page into the collection, 'replace' makes this page the
   * whole collection, 'none' returns data without touching the store.
   */
  merge?: 'upsert' | 'replace' | 'none';
}

export interface CollectionPage<K extends CollectionName = CollectionName> {
  data: EntityMap[K][];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface ApiClientOptions {
  /** API origin; '' = same origin. Defaults to NEXT_PUBLIC_API_BASE. */
  baseUrl?: string;
  /** Fetch implementation (tests). Defaults to global fetch. */
  fetchFn?: typeof fetch;
  /** Read-cache TTL in ms. Default {@link API_CACHE_TTL_MS}. */
  ttlMs?: number;
  /** Mutation debounce in ms. Default 600. */
  debounceMs?: number;
  /** Clock injection for tests. */
  now?: () => number;
}

export interface ApiClient {
  /** One paginated collection fetch (cached + deduped). */
  loadCollection<K extends CollectionName>(
    name: K,
    options?: CollectionQuery,
  ): Promise<CollectionPage<K>>;
  /**
   * Every record of a collection, paging through the API and then
   * replacing the local collection (pending local edits preserved).
   * For list screens that filter/sort client-side. On failure the
   * local records are returned and nothing is merged.
   */
  loadFullCollection<K extends CollectionName>(
    name: K,
    options?: { force?: boolean; perPage?: number },
  ): Promise<EntityMap[K][]>;
  /** One record by id, merged into the store; null when absent/offline. */
  loadRecord<K extends CollectionName>(
    name: K,
    id: string,
    options?: { force?: boolean },
  ): Promise<EntityMap[K] | null>;
  /** Collection counts from /api/stats (cached + deduped). */
  loadStats(options?: { force?: boolean }): Promise<Record<string, number>>;
  /** Database notifications, merged into the store (cached + deduped). */
  loadNotifications(
    options?: { force?: boolean },
  ): Promise<DatabaseNotification[]>;
  /** Send any pending per-record mutations now. */
  flushMutations(): Promise<void>;
  /** Drop cached reads (next load refetches). */
  clearCache(): void;
  /**
   * Re-take the diff baseline from the current store. Call after
   * an external reload/hydration (localStorage envelope, seed
   * rebuild) so reloaded records are not diffed against the
   * pre-reload snapshot and PATCHed en masse — including records
   * from another tenant, which 404/409 forever.
   */
  resetBaseline(): void;
  /** Flush pending mutations and unsubscribe from the store. */
  stop(): void;
}

interface CacheEntry {
  expiresAt: number;
  promise: Promise<unknown>;
}

function emptyPage<K extends CollectionName>(
  options: CollectionQuery,
): CollectionPage<K> {
  return {
    data: [],
    total: 0,
    page: options.page ?? 1,
    perPage: options.perPage ?? 25,
    totalPages: 0,
  };
}

/** Node timers get unref'd so a pending retry never holds a process open. */
function unrefTimer(timer: ReturnType<typeof setTimeout>): void {
  (timer as { unref?: () => void }).unref?.();
}

class ResourceApiClient implements ApiClient {
  private readonly store: Store;
  private readonly baseUrl: string;
  private readonly fetchFn: typeof fetch | undefined;
  private readonly ttlMs: number;
  private readonly debounceMs: number;
  private readonly now: () => number;

  /** Last-synced record JSON per collection/id (the diff baseline). */
  private readonly snapshot = new Map<CollectionName, Map<string, string>>();
  private readonly notificationSnapshot = new Map<string, string>();
  private readonly cache = new Map<string, CacheEntry>();

  private applying = false;
  private stopped = false;
  private unsubscribe: () => void;
  private debounceTimer: ReturnType<typeof setTimeout> | undefined;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private retryAttempt = 0;
  private flushing: Promise<void> | null = null;

  constructor(store: Store, options: ApiClientOptions = {}) {
    this.store = store;
    this.baseUrl = options.baseUrl ?? DEFAULT_API_BASE;
    this.fetchFn =
      options.fetchFn ??
      (typeof fetch !== 'undefined' ? fetch.bind(globalThis) : undefined);
    this.ttlMs = options.ttlMs ?? API_CACHE_TTL_MS;
    this.debounceMs = options.debounceMs ?? DEFAULT_DEBOUNCE_MS;
    this.now = options.now ?? (() => Date.now());

    this.resetBaseline();

    this.unsubscribe = store.subscribe(() => {
      if (this.applying || this.stopped) return;
      this.scheduleFlush();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Reads                                                             */
  /* ---------------------------------------------------------------- */

  loadCollection<K extends CollectionName>(
    name: K,
    options: CollectionQuery = {},
  ): Promise<CollectionPage<K>> {
    const key = `collection:${name}:${queryKey(options)}`;
    return this.cached(key, options.force, async () => {
      const page = await this.fetchCollectionPage(name, options);
      if (!page) return null;
      if (options.merge !== 'none') {
        this.applyServerRecords(name, page.data as unknown as AnyRecord[], {
          replace: options.merge === 'replace',
        });
      }
      return page;
    }).then((page) => (page as CollectionPage<K> | null) ?? emptyPage<K>(options));
  }

  async loadFullCollection<K extends CollectionName>(
    name: K,
    options: { force?: boolean; perPage?: number } = {},
  ): Promise<EntityMap[K][]> {
    const perPage = options.perPage ?? FULL_COLLECTION_PER_PAGE;
    const key = `full:${name}:${perPage}`;
    const records = await this.cached(key, options.force, async () => {
      const first = await this.fetchCollectionPage(name, { page: 1, perPage });
      if (!first) return null;
      const all = [...first.data];
      if (first.totalPages > 1) {
        const rest = await Promise.all(
          Array.from({ length: first.totalPages - 1 }, (_, i) =>
            this.fetchCollectionPage(name, { page: i + 2, perPage }),
          ),
        );
        // A failed page would silently truncate the replace-merge;
        // treat the whole load as failed and keep local data.
        if (rest.some((page) => page === null)) return null;
        for (const page of rest) all.push(...page!.data);
      }
      this.applyServerRecords(name, all as unknown as AnyRecord[], { replace: true });
      return all;
    });
    return (
      (records as EntityMap[K][] | null) ??
      (Object.values(this.store.getState().entities[name]) as EntityMap[K][])
    );
  }

  loadRecord<K extends CollectionName>(
    name: K,
    id: string,
    options: { force?: boolean } = {},
  ): Promise<EntityMap[K] | null> {
    const key = `record:${name}:${id}`;
    return this.cached(key, options.force, async () => {
      const body = await this.fetchJson(
        `/api/collections/${name}/${encodeURIComponent(id)}`,
      );
      const record = unwrapRecord(body);
      if (!record) return null;
      this.applyServerRecords(name, [record], { replace: false });
      return record as unknown as EntityMap[K];
    }) as Promise<EntityMap[K] | null>;
  }

  loadStats(
    options: { force?: boolean } = {},
  ): Promise<Record<string, number>> {
    return this.cached('stats', options.force, async () => {
      const body = await this.fetchJson('/api/stats');
      if (!body || typeof body !== 'object') return null;
      // Tolerate { counts: {...} }, { data: {...} } and a flat map.
      const source =
        (body as Record<string, unknown>).counts ??
        (body as Record<string, unknown>).data ??
        body;
      if (!source || typeof source !== 'object') return null;
      const counts: Record<string, number> = {};
      for (const [name, value] of Object.entries(
        source as Record<string, unknown>,
      )) {
        if (typeof value === 'number') counts[name] = value;
      }
      return counts;
    }).then((counts) => (counts as Record<string, number> | null) ?? {});
  }

  loadNotifications(
    options: { force?: boolean } = {},
  ): Promise<DatabaseNotification[]> {
    return this.cached('notifications', options.force, async () => {
      const body = await this.fetchJson('/api/notifications');
      const records = unwrapList(body) as DatabaseNotification[] | null;
      if (!records) return null;
      this.applyServerNotifications(records);
      return records;
    }).then(
      (records) =>
        (records as DatabaseNotification[] | null) ??
        Object.values(this.store.getState().databaseNotifications),
    );
  }

  clearCache(): void {
    this.cache.clear();
  }

  resetBaseline(): void {
    // Baseline = whatever the store already holds (seed/localStorage).
    // Only changes from here on are mutations; server loads advance
    // the baseline as they merge (see applyServerRecords).
    const state = this.store.getState();
    for (const name of COLLECTION_NAMES) {
      const map = new Map<string, string>();
      for (const record of Object.values(state.entities[name])) {
        map.set(record.id, JSON.stringify(record));
      }
      this.snapshot.set(name, map);
    }
    this.notificationSnapshot.clear();
    for (const record of Object.values(state.databaseNotifications)) {
      this.notificationSnapshot.set(record.id, JSON.stringify(record));
    }
    clearTimeout(this.debounceTimer);
    clearTimeout(this.retryTimer);
    this.retryAttempt = 0;
  }

  /* ---------------------------------------------------------------- */
  /* Writes: diff the store against the snapshot, per record          */
  /* ---------------------------------------------------------------- */

  flushMutations(): Promise<void> {
    if (this.flushing) return this.flushing;
    this.flushing = this.flushOnce().finally(() => {
      this.flushing = null;
    });
    return this.flushing;
  }

  stop(): void {
    if (this.stopped) return;
    this.stopped = true;
    clearTimeout(this.debounceTimer);
    clearTimeout(this.retryTimer);
    this.unsubscribe();
    // Fire-and-forget: teardown cannot await, but pending edits
    // should still reach the API instead of becoming the next
    // session's baseline unsent.
    void this.flushMutations();
  }

  private scheduleFlush(): void {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      void this.flushMutations();
    }, this.debounceMs);
    unrefTimer(this.debounceTimer);
  }

  private async flushOnce(): Promise<void> {
    const mutations = this.diff();
    if (mutations.length === 0) {
      this.retryAttempt = 0;
      return;
    }
    let failures = 0;
    for (const mutation of mutations) {
      const ok = await this.sendMutation(mutation);
      if (!ok) failures += 1;
    }
    if (failures > 0) {
      // Snapshot still holds the unsent records, so the retry diff
      // is exactly what failed (plus anything edited meanwhile).
      const delay = Math.min(30_000, 1_000 * 2 ** this.retryAttempt);
      this.retryAttempt += 1;
      clearTimeout(this.retryTimer);
      this.retryTimer = setTimeout(() => {
        if (!this.stopped) void this.flushMutations();
      }, delay);
      unrefTimer(this.retryTimer);
      return;
    }
    this.retryAttempt = 0;
    // Edits made while requests were in flight are not in this
    // diff; flush again if the store moved on.
    if (this.diff().length > 0) this.scheduleFlush();
  }

  private diff(): Mutation[] {
    const state = this.store.getState();
    const creates: Mutation[] = [];
    const updates: Mutation[] = [];
    const deletes: Mutation[] = [];
    for (const name of COLLECTION_NAMES) {
      const synced = this.snapshot.get(name)!;
      const local = state.entities[name] as unknown as Record<string, AnyRecord>;
      for (const record of Object.values(local)) {
        const json = JSON.stringify(record);
        const before = synced.get(record.id);
        if (before === undefined) {
          creates.push({ kind: 'create', collection: name, record, json });
        } else if (before !== json) {
          updates.push({ kind: 'update', collection: name, record, json });
        }
      }
      for (const id of synced.keys()) {
        if (!local[id]) deletes.push({ kind: 'delete', collection: name, id });
      }
    }
    // Parents before children on create (COLLECTION_NAMES order),
    // children before parents on delete (reverse), updates between.
    deletes.reverse();
    return [...creates, ...updates, ...deletes];
  }

  private async sendMutation(mutation: Mutation): Promise<boolean> {
    const { collection } = mutation;
    const synced = this.snapshot.get(collection)!;
    if (mutation.kind === 'delete') {
      const status = await this.send(
        'DELETE',
        `/api/collections/${collection}/${encodeURIComponent(mutation.id)}`,
      );
      // Already gone server-side counts as synced.
      if (status !== null && (status < 300 || status === 404)) {
        synced.delete(mutation.id);
        return true;
      }
      return false;
    }

    const { record, json } = mutation;
    const path =
      mutation.kind === 'create'
        ? `/api/collections/${collection}`
        : `/api/collections/${collection}/${encodeURIComponent(record.id)}`;
    let status = await this.send(
      mutation.kind === 'create' ? 'POST' : 'PATCH',
      path,
      json,
    );
    // Reconcile id drift: PATCH of a record the server lost becomes
    // a POST; POST of an id the server already has becomes a PATCH.
    if (mutation.kind === 'update' && status === 404) {
      status = await this.send('POST', `/api/collections/${collection}`, json);
      if (status === 409) {
        // Id exists but is not visible to this tenant (e.g. the
        // seeded team_2 while signed in as team_1): PATCH would
        // 404 again. Mark synced so it does not retry forever
        // with 404/409 noise on every load.
        synced.set(record.id, json);
        return true;
      }
    } else if (mutation.kind === 'create' && status === 409) {
      status = await this.send(
        'PATCH',
        `/api/collections/${collection}/${encodeURIComponent(record.id)}`,
        json,
      );
      if (status === 404) {
        synced.set(record.id, json);
        return true;
      }
    }
    if (status === null || status >= 300) return false;
    synced.set(record.id, json);
    return true;
  }

  /* ---------------------------------------------------------------- */
  /* Server -> store merges (echo-guarded, pending-edit preserving)   */
  /* ---------------------------------------------------------------- */

  private applyServerRecords(
    name: CollectionName,
    records: AnyRecord[],
    options: { replace: boolean },
  ): void {
    const synced = this.snapshot.get(name)!;
    const local = this.store.getState().entities[name] as unknown as Record<
      string,
      AnyRecord
    >;
    const merged: AnyRecord[] = [];
    const seen = new Set<string>();
    for (const record of records) {
      seen.add(record.id);
      const localRecord = local[record.id];
      const pendingEdit =
        localRecord !== undefined &&
        JSON.stringify(localRecord) !== synced.get(record.id);
      const pendingDelete =
        localRecord === undefined && synced.has(record.id);
      // Advance the baseline first: merging below then diffs clean.
      synced.set(record.id, JSON.stringify(record));
      if (pendingDelete) continue; // keep it deleted; DELETE still queued
      merged.push(pendingEdit ? localRecord : record);
    }
    if (options.replace) {
      for (const record of Object.values(local)) {
        if (seen.has(record.id)) continue;
        if (!synced.has(record.id)) {
          // Locally created, server has not seen it yet: survives
          // the replace, its POST is still queued.
          merged.push(record);
        } else if (JSON.stringify(record) !== synced.get(record.id)) {
          // Deleted server-side but edited locally: keep the edit;
          // dropping the baseline turns the diff into a re-create.
          merged.push(record);
          synced.delete(record.id);
        }
        // Unchanged + absent server-side: deleted elsewhere, the
        // replace drops it and the baseline forgets it (no echo
        // DELETE back to the server).
        else synced.delete(record.id);
      }
      for (const id of [...synced.keys()]) {
        if (!seen.has(id) && !local[id]) synced.delete(id);
      }
    }
    this.applying = true;
    try {
      this.store.mergeCollection(
        name,
        merged as unknown as EntityMap[typeof name][],
        options,
      );
    } finally {
      this.applying = false;
    }
  }

  private applyServerNotifications(records: DatabaseNotification[]): void {
    const local = this.store.getState().databaseNotifications;
    const merged: DatabaseNotification[] = [];
    const seen = new Set<string>();
    for (const record of records) {
      seen.add(record.id);
      const localRecord = local[record.id];
      const pendingEdit =
        localRecord !== undefined &&
        JSON.stringify(localRecord) !== this.notificationSnapshot.get(record.id);
      const pendingDelete =
        localRecord === undefined && this.notificationSnapshot.has(record.id);
      this.notificationSnapshot.set(record.id, JSON.stringify(record));
      if (pendingDelete) continue;
      merged.push(pendingEdit ? localRecord : record);
    }
    for (const record of Object.values(local)) {
      if (!seen.has(record.id) && !this.notificationSnapshot.has(record.id)) {
        merged.push(record);
      }
    }
    this.applying = true;
    try {
      this.store.mergeNotifications(merged, { replace: true });
    } finally {
      this.applying = false;
    }
  }

  /* ---------------------------------------------------------------- */
  /* Transport + cache                                                 */
  /* ---------------------------------------------------------------- */

  private async fetchCollectionPage<K extends CollectionName>(
    name: K,
    options: CollectionQuery,
  ): Promise<CollectionPage<K> | null> {
    const params = new URLSearchParams();
    params.set('page', String(options.page ?? 1));
    params.set('perPage', String(options.perPage ?? 25));
    if (options.search) params.set('search', options.search);
    if (options.sort) params.set('sort', options.sort);
    if (options.dir) params.set('dir', options.dir);
    for (const [field, value] of Object.entries(options.filter ?? {})) {
      if (value !== null && value !== undefined) {
        params.set(`filter[${field}]`, String(value));
      }
    }
    const body = await this.fetchJson(
      `/api/collections/${name}?${params.toString()}`,
    );
    if (!body || typeof body !== 'object') return null;
    const page = body as Partial<CollectionPage<K>>;
    if (!Array.isArray(page.data)) return null;
    return {
      data: page.data,
      total: page.total ?? page.data.length,
      page: page.page ?? options.page ?? 1,
      perPage: page.perPage ?? options.perPage ?? 25,
      totalPages: page.totalPages ?? 1,
    };
  }

  /** GET JSON; null on any failure (offline, non-2xx, bad body). */
  private async fetchJson(path: string): Promise<unknown> {
    if (!this.fetchFn) return null;
    try {
      const response = await this.fetchFn(`${this.baseUrl}${path}`, {
        credentials: 'include',
        headers: { accept: 'application/json' },
      });
      if (!response.ok) return null;
      return (await response.json()) as unknown;
    } catch {
      return null;
    }
  }

  /** Mutation request; HTTP status, or null on network failure. */
  private async send(
    method: string,
    path: string,
    body?: string,
  ): Promise<number | null> {
    if (!this.fetchFn) return null;
    try {
      const response = await this.fetchFn(`${this.baseUrl}${path}`, {
        method,
        credentials: 'include',
        headers: body ? { 'content-type': 'application/json' } : undefined,
        body,
      });
      return response.status;
    } catch {
      return null;
    }
  }

  /**
   * TTL cache with in-flight dedupe. The loader runs (and merges
   * into the store) only on a fresh fetch; cache hits return the
   * stored result untouched. Null results (failures) are not cached.
   */
  private cached<T>(
    key: string,
    force: boolean | undefined,
    load: () => Promise<T | null>,
  ): Promise<T | null> {
    const hit = this.cache.get(key);
    if (!force && hit && hit.expiresAt > this.now()) {
      return hit.promise as Promise<T | null>;
    }
    const promise = load().then(
      (value) => {
        if (value === null && this.cache.get(key)?.promise === promise) {
          this.cache.delete(key);
        }
        return value;
      },
      () => {
        if (this.cache.get(key)?.promise === promise) this.cache.delete(key);
        return null;
      },
    );
    this.cache.set(key, { expiresAt: this.now() + this.ttlMs, promise });
    return promise;
  }
}

type Mutation =
  | { kind: 'create' | 'update'; collection: CollectionName; record: AnyRecord; json: string }
  | { kind: 'delete'; collection: CollectionName; id: string };

function queryKey(options: CollectionQuery): string {
  const filter = Object.entries(options.filter ?? {})
    .filter(([, value]) => value !== null && value !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify({
    page: options.page ?? 1,
    perPage: options.perPage ?? 25,
    search: options.search ?? '',
    sort: options.sort ?? '',
    dir: options.dir ?? '',
    filter,
    merge: options.merge ?? 'upsert',
  });
}

/** `{ data: record }` or the record itself. */
function unwrapRecord(body: unknown): AnyRecord | null {
  if (!body || typeof body !== 'object') return null;
  const data = (body as Record<string, unknown>).data;
  const record = (data && typeof data === 'object' ? data : body) as AnyRecord;
  return typeof record.id === 'string' ? record : null;
}

/** `[...]` or `{ data: [...] }`. */
function unwrapList(body: unknown): AnyRecord[] | null {
  if (Array.isArray(body)) return body as AnyRecord[];
  if (body && typeof body === 'object') {
    const data = (body as Record<string, unknown>).data;
    if (Array.isArray(data)) return data as AnyRecord[];
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Client registry: one client per store, shared by the provider     */
/* (startApiSync) and route loading (getApiClient), so whichever     */
/* runs first creates it and the other reuses it.                    */
/* ------------------------------------------------------------------ */

const clients = new WeakMap<Store, ResourceApiClient>();
const startCounts = new WeakMap<Store, number>();
let activeClient: ResourceApiClient | null = null;

/** Standalone client for a store (not registered as the active one). */
export function createApiClient(store: Store, options?: ApiClientOptions): ApiClient {
  return new ResourceApiClient(store, options);
}

export function getApiClient(store: Store, options?: ApiClientOptions): ApiClient {
  let client = clients.get(store);
  if (!client) {
    client = new ResourceApiClient(store, options);
    clients.set(store, client);
  }
  activeClient = client;
  return client;
}

/**
 * Start syncing a store (StoreProvider mount). No initial fetch:
 * reads happen per route through the client. Returns the stop
 * function; nested starts for the same store are refcounted.
 */
export function startApiSync(store: Store, options?: ApiClientOptions): () => void {
  const client = getApiClient(store, options) as ResourceApiClient;
  startCounts.set(store, (startCounts.get(store) ?? 0) + 1);
  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    const remaining = (startCounts.get(store) ?? 1) - 1;
    startCounts.set(store, remaining);
    if (remaining > 0) return;
    clients.delete(store);
    if (activeClient === client) activeClient = null;
    client.stop();
  };
}

/* Module-level convenience delegates to the active client, for      */
/* callers that do not hold the store. With no client started they   */
/* resolve empty instead of throwing (offline/static safety).        */

export function loadCollection<K extends CollectionName>(
  name: K,
  options?: CollectionQuery,
): Promise<CollectionPage<K>> {
  return activeClient
    ? activeClient.loadCollection(name, options)
    : Promise.resolve(emptyPage<K>(options ?? {}));
}

export function loadFullCollection<K extends CollectionName>(
  name: K,
  options?: { force?: boolean; perPage?: number },
): Promise<EntityMap[K][]> {
  return activeClient
    ? activeClient.loadFullCollection(name, options)
    : Promise.resolve([]);
}

export function loadRecord<K extends CollectionName>(
  name: K,
  id: string,
  options?: { force?: boolean },
): Promise<EntityMap[K] | null> {
  return activeClient
    ? activeClient.loadRecord(name, id, options)
    : Promise.resolve(null);
}

export function loadStats(
  options?: { force?: boolean },
): Promise<Record<string, number>> {
  return activeClient ? activeClient.loadStats(options) : Promise.resolve({});
}

export function loadNotifications(
  options?: { force?: boolean },
): Promise<DatabaseNotification[]> {
  return activeClient
    ? activeClient.loadNotifications(options)
    : Promise.resolve([]);
}

/**
 * Flush pending record mutations now instead of waiting for the
 * debounce. Callers that navigate right after a save (create ->
 * edit page) must await this, or the destination route fetches the
 * record before its POST lands and 404s.
 */
export function flushMutations(): Promise<void> {
  return activeClient ? activeClient.flushMutations() : Promise.resolve();
}

/** Re-baseline the active client after an external store reload. */
export function resetApiBaseline(): void {
  activeClient?.resetBaseline();
}
