/**
 * Central domain store — STATE_MANAGEMENT.md §§2–3, 10 and
 * LOCALSTORAGE_CONTRACT.md §§8–10.
 *
 * Framework-agnostic (no DOM, no React): React binding lives in react.tsx.
 * One store, normalised `Record<id, entity>` maps, immutable updates with
 * structural sharing, single write path through these actions, debounced
 * persistence through the injected adapter (persistence.ts is the only
 * file touching localStorage).
 */

import type {
  AppState,
  CollectionName,
  DatabaseNotification,
  Entities,
  EntityMap,
  Preferences,
  SeedProfile,
  Session,
  TablePreferences,
  ThemePreference,
} from './types';
import { isSoftDeletable } from './types';
import {
  buildEmptyState,
  clearStorage,
  createLocalStorageAdapter,
  loadEnvelope,
  saveEnvelope,
  type BuildSeed,
  type LoadResult,
  type RecoveryKind,
  type StorageAdapter,
} from './persistence';
import { RELATIONSHIPS } from './relationships';
import { queryCollection, type QueryOptions, type QueryResult } from './query';
import { resolveRelated } from './relationships';

export interface StoreOptions {
  /** Injected storage. Omit for browser localStorage; pass null for memory-only. */
  adapter?: StorageAdapter | null;
  seedProfile?: SeedProfile;
  appVersion?: string;
  /**
   * Injected seed builder for fresh/corrupt loads and resets.
   * Defaults to an empty envelope; the demo passes its
   * `buildSeedState` (src/demo/lib/seed.ts).
   */
  buildSeed?: BuildSeed;
  /** Clock injection for tests; defaults to real time for mutations. */
  now?: () => string;
  /** Persist debounce (LOCALSTORAGE_CONTRACT.md §9: at most every 250 ms). */
  persistDebounceMs?: number;
}

export interface PersistenceStatus {
  recovery: RecoveryKind;
  notice: string | null;
  problems: string[];
  /** Last save error (e.g. quota); in-memory state stays authoritative. */
  saveError: string | null;
  /** Serialized envelope size in characters (~2 MB budget, §9). */
  size: number;
  /** True when storage is unavailable or blocked (newer-version data). */
  persistenceBlocked: boolean;
}

export type DeleteResult =
  | { ok: true; mode: 'soft' | 'hard' }
  | { ok: false; reason: string };

export type CreateInput<K extends CollectionName> = Omit<
  EntityMap[K],
  'id' | 'createdAt' | 'updatedAt'
> & { id?: string };

export type UpdateInput<K extends CollectionName> = Partial<
  Omit<EntityMap[K], 'id' | 'createdAt'>
>;

const ID_PREFIX: Record<CollectionName, string> = {
  users: 'user',
  teams: 'team',
  brands: 'brand',
  productCategories: 'product_category',
  products: 'product',
  customers: 'customer',
  orders: 'order',
  orderItems: 'order_item',
  orderAddresses: 'order_address',
  payments: 'payment',
  addresses: 'address',
  authors: 'author',
  postCategories: 'post_category',
  posts: 'post',
  comments: 'comment',
  departments: 'department',
  employees: 'employee',
  leaveRequests: 'leave_request',
  projects: 'project',
  tasks: 'task',
  timesheets: 'timesheet',
  expenses: 'expense',
  expenseLines: 'expense_line',
};

type Listener = () => void;

/** True when both maps hold the identical object for every id. */
function sameRecordMap<T extends { id: string }>(
  a: Record<string, T>,
  b: Record<string, T>,
): boolean {
  const aIds = Object.keys(a);
  if (aIds.length !== Object.keys(b).length) return false;
  return aIds.every((id) => a[id] === b[id]);
}

export interface Store {
  getState(): AppState;
  subscribe(listener: Listener): () => void;
  persistenceStatus(): PersistenceStatus;
  /** Flush any pending debounced write immediately (wire to pagehide in UI). */
  flush(): void;
  /** Re-read storage (e.g. after a cross-tab `storage` event in the UI). */
  reloadFromStorage(): void;
  /** Replace state with a server envelope (Go API hydration). */
  hydrate(envelope: AppState): void;
  /**
   * Merge server records into one collection (scoped API loads).
   * Upserts by id by default; `replace: true` makes the given records
   * the whole collection (full-collection loads). Records that are
   * deep-equal to the local copy keep their local object identity, and
   * a merge that changes nothing does not emit.
   */
  mergeCollection<K extends CollectionName>(
    collection: K,
    records: readonly EntityMap[K][],
    options?: { replace?: boolean },
  ): void;
  /** Merge server database notifications; same semantics as above. */
  mergeNotifications(
    records: readonly DatabaseNotification[],
    options?: { replace?: boolean },
  ): void;

  /* Generic typed CRUD */
  get<K extends CollectionName>(collection: K, id: string): EntityMap[K] | null;
  list<K extends CollectionName>(
    collection: K,
    options?: Omit<QueryOptions<EntityMap[K]>, 'page' | 'perPage'>,
  ): EntityMap[K][];
  query<K extends CollectionName>(
    collection: K,
    options?: QueryOptions<EntityMap[K]>,
  ): QueryResult<EntityMap[K]>;
  create<K extends CollectionName>(collection: K, input: CreateInput<K>): EntityMap[K];
  update<K extends CollectionName>(
    collection: K,
    id: string,
    patch: UpdateInput<K>,
  ): EntityMap[K] | null;
  /** Soft-delete where the model supports it, otherwise hard delete. */
  remove(collection: CollectionName, id: string): DeleteResult;
  restore(collection: CollectionName, id: string): boolean;
  forceDelete(collection: CollectionName, id: string): DeleteResult;
  /** Many-to-many attach/detach on the owner-side id array. */
  attach(
    collection: CollectionName,
    id: string,
    idArrayField: string,
    targetCollection: CollectionName,
    targetId: string,
  ): boolean;
  detach(
    collection: CollectionName,
    id: string,
    idArrayField: string,
    targetId: string,
  ): boolean;
  related(collection: CollectionName, record: { id: string }, relationName: string): unknown;

  /* Database notifications */
  createNotification(
    input: Omit<DatabaseNotification, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
  ): DatabaseNotification;
  markNotificationRead(id: string): boolean;
  markAllNotificationsRead(userId: string): number;
  deleteNotification(id: string): boolean;

  /* Session / preferences */
  setSession(patch: Partial<Session>): void;
  logout(): void;
  setTheme(theme: ThemePreference): void;
  setSidebarCollapsed(collapsed: boolean): void;
  setTablePreferences(tableId: string, prefs: TablePreferences): void;

  /* Reset (LOCALSTORAGE_CONTRACT.md §10) */
  resetDemoData(profile?: SeedProfile): void;
  factoryReset(profile?: SeedProfile): void;
}

export function createStore(options: StoreOptions = {}): Store {
  const adapter =
    options.adapter === undefined ? createLocalStorageAdapter() : options.adapter;
  const seedProfile = options.seedProfile ?? 'demo';
  const appVersion = options.appVersion ?? '0.0.0';
  const now = options.now ?? (() => new Date().toISOString());
  const debounceMs = options.persistDebounceMs ?? 250;

  const buildSeed = options.buildSeed ?? buildEmptyState;
  const loaded: LoadResult = loadEnvelope(adapter, { seedProfile, appVersion, buildSeed });
  let state: AppState = loaded.envelope;
  let recovery: RecoveryKind = loaded.recovery;
  let notice: string | null = loaded.notice;
  let problems: string[] = loaded.problems;
  let saveError: string | null = null;
  let lastSize = JSON.stringify(state).length;
  // Never overwrite newer-version data until an explicit reset (§4).
  let persistenceBlocked = recovery === 'newer-version' || adapter === null;

  const listeners = new Set<Listener>();
  let persistTimer: ReturnType<typeof setTimeout> | null = null;
  let idSequence = 0;

  function emit() {
    for (const listener of [...listeners]) listener();
  }

  function persistNow() {
    if (persistTimer) {
      clearTimeout(persistTimer);
      persistTimer = null;
    }
    if (persistenceBlocked) return;
    const result = saveEnvelope(adapter, state);
    lastSize = result.size;
    saveError = result.ok ? null : result.error;
    if (!result.ok) emit(); // surface the warning; retry on next mutation
  }

  function schedulePersist() {
    if (persistenceBlocked) return;
    if (debounceMs <= 0) {
      persistNow();
      return;
    }
    if (persistTimer) clearTimeout(persistTimer);
    persistTimer = setTimeout(persistNow, debounceMs);
  }

  function commit(next: AppState) {
    state = next;
    emit();
    schedulePersist();
  }

  function withCollection<K extends CollectionName>(
    collection: K,
    map: Record<string, EntityMap[K]>,
  ): AppState {
    return { ...state, entities: { ...state.entities, [collection]: map } };
  }

  function nextId(collection: CollectionName): string {
    const prefix = ID_PREFIX[collection];
    const existing = state.entities[collection];
    let max = 0;
    for (const id of Object.keys(existing)) {
      const match = id.match(/_(\d+)$/);
      if (match) max = Math.max(max, Number(match[1]));
    }
    idSequence += 1;
    let candidate = `${prefix}_${max + idSequence}`;
    while (existing[candidate]) {
      idSequence += 1;
      candidate = `${prefix}_${max + idSequence}`;
    }
    return candidate;
  }

  /** Referential integrity: belongsTo FKs must resolve or be null (§8). */
  function validateForeignKeys(
    collection: CollectionName,
    record: Record<string, unknown>,
  ) {
    for (const relation of RELATIONSHIPS[collection]) {
      if (relation.kind !== 'belongsTo' || !relation.foreignKey) continue;
      if (collection === 'orderAddresses' && relation.foreignKey === 'addressableId') continue;
      const value = record[relation.foreignKey];
      if (value == null) continue;
      if (typeof value !== 'string' || !state.entities[relation.target][value]) {
        throw new Error(
          `${collection}.${relation.foreignKey} references missing ${relation.target} "${String(value)}"`,
        );
      }
    }
    if (collection === 'comments') {
      const target = record.commentableType === 'Product' ? 'products' : 'posts';
      const id = record.commentableId;
      if (typeof id !== 'string' || !state.entities[target][id]) {
        throw new Error(`comments.commentableId references missing ${target} "${String(id)}"`);
      }
    }
    if (collection === 'orderAddresses') {
      const id = record.addressableId;
      if (typeof id !== 'string' || !state.entities.orders[id]) {
        throw new Error(`orderAddresses.addressableId references missing orders "${String(id)}"`);
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /* Hard-delete rules (LOCALSTORAGE_CONTRACT.md §8)                   */
  /* ---------------------------------------------------------------- */

  function hardDelete(collection: CollectionName, id: string): DeleteResult {
    if (!state.entities[collection][id]) return { ok: false, reason: 'record not found' };
    const entities: Entities = { ...state.entities };
    const mapOf = <K extends CollectionName>(name: K) => {
      entities[name] = { ...entities[name] };
      return entities[name] as Record<string, EntityMap[K]>;
    };
    const deleteWhere = <K extends CollectionName>(
      name: K,
      predicate: (row: EntityMap[K]) => boolean,
    ) => {
      const map = mapOf(name);
      for (const row of Object.values(map)) {
        if (predicate(row)) delete map[row.id];
      }
    };
    const nullWhere = <K extends CollectionName>(
      name: K,
      field: string,
      predicate: (row: EntityMap[K]) => boolean,
    ) => {
      const map = mapOf(name);
      for (const row of Object.values(map)) {
        if (predicate(row)) {
          map[row.id] = { ...row, [field]: null, updatedAt: now() } as EntityMap[K];
        }
      }
    };
    const detachFrom = <K extends CollectionName>(name: K, field: string) => {
      const map = mapOf(name);
      for (const row of Object.values(map)) {
        const ids = (row as unknown as Record<string, unknown>)[field];
        if (Array.isArray(ids) && ids.includes(id)) {
          map[row.id] = {
            ...row,
            [field]: ids.filter((x) => x !== id),
            updatedAt: now(),
          } as EntityMap[K];
        }
      }
    };
    const countWhere = <K extends CollectionName>(
      name: K,
      predicate: (row: EntityMap[K]) => boolean,
    ) => Object.values(state.entities[name]).filter(predicate).length;
    const blocked = (what: string): DeleteResult => ({
      ok: false,
      reason: `Cannot delete: ${what} still reference this record`,
    });

    switch (collection) {
      case 'orders':
        deleteWhere('orderItems', (r) => r.orderId === id);
        deleteWhere('payments', (r) => r.orderId === id);
        deleteWhere('orderAddresses', (r) => r.addressableId === id);
        break;
      case 'expenses':
        deleteWhere('expenseLines', (r) => r.expenseId === id);
        break;
      case 'products':
        deleteWhere('comments', (r) => r.commentableType === 'Product' && r.commentableId === id);
        break;
      case 'posts':
        deleteWhere('comments', (r) => r.commentableType === 'Post' && r.commentableId === id);
        break;
      case 'customers':
        nullWhere('orders', 'customerId', (r) => r.customerId === id);
        nullWhere('comments', 'customerId', (r) => r.customerId === id);
        break;
      case 'brands':
        if (countWhere('products', (r) => r.brandId === id) > 0) return blocked('products');
        break;
      case 'authors':
        if (countWhere('posts', (r) => r.authorId === id) > 0) return blocked('posts');
        break;
      case 'postCategories':
        if (countWhere('posts', (r) => r.postCategoryId === id) > 0) return blocked('posts');
        break;
      case 'productCategories':
        if (countWhere('productCategories', (r) => r.parentId === id) > 0)
          return blocked('child categories');
        detachFrom('products', 'categoryIds');
        break;
      case 'departments':
        if (countWhere('departments', (r) => r.parentId === id) > 0)
          return blocked('child departments');
        if (countWhere('employees', (r) => r.departmentId === id) > 0)
          return blocked('employees');
        if (countWhere('projects', (r) => r.departmentId === id) > 0)
          return blocked('projects');
        break;
      case 'employees':
        if (countWhere('leaveRequests', (r) => r.employeeId === id) > 0)
          return blocked('leave requests');
        if (countWhere('timesheets', (r) => r.employeeId === id) > 0)
          return blocked('timesheets');
        if (countWhere('expenses', (r) => r.employeeId === id) > 0)
          return blocked('expenses');
        if (countWhere('tasks', (r) => r.assignedTo === id) > 0)
          return blocked('assigned tasks');
        nullWhere('leaveRequests', 'approverId', (r) => r.approverId === id);
        nullWhere('expenses', 'approvedBy', (r) => r.approvedBy === id);
        break;
      case 'projects':
        if (countWhere('tasks', (r) => r.projectId === id) > 0) return blocked('tasks');
        if (countWhere('timesheets', (r) => r.projectId === id) > 0)
          return blocked('timesheets');
        if (countWhere('expenses', (r) => r.projectId === id) > 0)
          return blocked('expenses');
        break;
      case 'teams':
        detachFrom('users', 'teamIds');
        break;
      case 'addresses':
        detachFrom('customers', 'addressIds');
        detachFrom('brands', 'addressIds');
        break;
      case 'tasks':
        nullWhere('timesheets', 'taskId', (r) => r.taskId === id);
        break;
      default:
        break;
    }

    const own = mapOf(collection);
    delete own[id];

    let next: AppState = { ...state, entities };
    if (collection === 'users') {
      const notifications = { ...state.databaseNotifications };
      for (const n of Object.values(notifications)) {
        if (n.userId === id) delete notifications[n.id];
      }
      next = {
        ...next,
        databaseNotifications: notifications,
        session:
          state.session.userId === id
            ? { ...state.session, userId: null, tenantId: null }
            : state.session,
      };
    }
    if (collection === 'teams' && state.session.tenantId === id) {
      next = { ...next, session: { ...next.session, tenantId: null } };
    }
    commit(next);
    return { ok: true, mode: 'hard' };
  }

  /* ---------------------------------------------------------------- */

  const store: Store = {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    persistenceStatus: () => ({
      recovery,
      notice,
      problems,
      saveError,
      size: lastSize,
      persistenceBlocked,
    }),
    flush: persistNow,
    reloadFromStorage() {
      if (!adapter || persistenceBlocked) return;
      const reloaded = loadEnvelope(adapter, { seedProfile, appVersion, buildSeed });
      state = reloaded.envelope;
      recovery = reloaded.recovery;
      notice = reloaded.notice;
      problems = reloaded.problems;
      emit();
    },

    hydrate(envelope) {
      state = envelope;
      emit();
    },

    mergeCollection(collection, records, options) {
      const existing = state.entities[collection] as Record<
        string,
        EntityMap[typeof collection]
      >;
      const next: Record<string, EntityMap[typeof collection]> = options?.replace
        ? {}
        : { ...existing };
      for (const record of records) {
        const local = existing[record.id];
        // Keep the local object when the server copy is identical so
        // subscribers/selectors see no change for untouched rows.
        next[record.id] =
          local && JSON.stringify(local) === JSON.stringify(record) ? local : record;
      }
      if (sameRecordMap(existing, next)) return;
      commit(withCollection(collection, next));
    },

    mergeNotifications(records, options) {
      const existing = state.databaseNotifications;
      const next: Record<string, DatabaseNotification> = options?.replace
        ? {}
        : { ...existing };
      for (const record of records) {
        const local = existing[record.id];
        next[record.id] =
          local && JSON.stringify(local) === JSON.stringify(record) ? local : record;
      }
      if (sameRecordMap(existing, next)) return;
      commit({ ...state, databaseNotifications: next });
    },

    get: (collection, id) => state.entities[collection][id] ?? null,
    list: (collection, options) =>
      queryCollection(state.entities[collection], options).rows,
    query: (collection, options) => queryCollection(state.entities[collection], options),

    create(collection, input) {
      const timestamp = now();
      const record = {
        ...input,
        id: input.id ?? nextId(collection),
        createdAt: timestamp,
        updatedAt: timestamp,
      } as unknown as EntityMap[typeof collection] & Record<string, unknown>;
      if (isSoftDeletable(collection) && record.deletedAt === undefined) {
        record.deletedAt = null;
      }
      if (state.entities[collection][record.id]) {
        throw new Error(`${collection} record "${record.id}" already exists`);
      }
      validateForeignKeys(collection, record);
      commit(
        withCollection(collection, {
          ...state.entities[collection],
          [record.id]: record,
        }),
      );
      return record;
    },

    update(collection, id, patch) {
      const existing = state.entities[collection][id];
      if (!existing) return null;
      const record = {
        ...existing,
        ...patch,
        id,
        createdAt: existing.createdAt,
        updatedAt: now(),
      } as EntityMap[typeof collection];
      validateForeignKeys(collection, record as unknown as Record<string, unknown>);
      commit(
        withCollection(collection, { ...state.entities[collection], [id]: record }),
      );
      return record;
    },

    remove(collection, id) {
      const existing = state.entities[collection][id];
      if (!existing) return { ok: false, reason: 'record not found' };
      if (isSoftDeletable(collection)) {
        const timestamp = now();
        commit(
          withCollection(collection, {
            ...state.entities[collection],
            [id]: { ...existing, deletedAt: timestamp, updatedAt: timestamp },
          } as Record<string, EntityMap[typeof collection]>),
        );
        return { ok: true, mode: 'soft' };
      }
      return hardDelete(collection, id);
    },

    restore(collection, id) {
      if (!isSoftDeletable(collection)) return false;
      const existing = state.entities[collection][id];
      if (!existing) return false;
      commit(
        withCollection(collection, {
          ...state.entities[collection],
          [id]: { ...existing, deletedAt: null, updatedAt: now() },
        } as Record<string, EntityMap[typeof collection]>),
      );
      return true;
    },

    forceDelete: (collection, id) => hardDelete(collection, id),

    attach(collection, id, idArrayField, targetCollection, targetId) {
      const existing = state.entities[collection][id] as unknown as
        | Record<string, unknown>
        | undefined;
      if (!existing || !state.entities[targetCollection][targetId]) return false;
      const ids = existing[idArrayField];
      if (!Array.isArray(ids) || ids.includes(targetId)) return false;
      commit(
        withCollection(collection, {
          ...state.entities[collection],
          [id]: { ...existing, [idArrayField]: [...ids, targetId], updatedAt: now() },
        } as Record<string, EntityMap[typeof collection]>),
      );
      return true;
    },

    detach(collection, id, idArrayField, targetId) {
      const existing = state.entities[collection][id] as unknown as
        | Record<string, unknown>
        | undefined;
      if (!existing) return false;
      const ids = existing[idArrayField];
      if (!Array.isArray(ids) || !ids.includes(targetId)) return false;
      commit(
        withCollection(collection, {
          ...state.entities[collection],
          [id]: {
            ...existing,
            [idArrayField]: ids.filter((x) => x !== targetId),
            updatedAt: now(),
          },
        } as Record<string, EntityMap[typeof collection]>),
      );
      return true;
    },

    related: (collection, record, relationName) =>
      resolveRelated(state, collection, record, relationName),

    createNotification(input) {
      const timestamp = now();
      const record: DatabaseNotification = {
        ...input,
        id: input.id ?? `notification_${Object.keys(state.databaseNotifications).length + 1 + ++idSequence}`,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      commit({
        ...state,
        databaseNotifications: { ...state.databaseNotifications, [record.id]: record },
      });
      return record;
    },

    markNotificationRead(id) {
      const existing = state.databaseNotifications[id];
      if (!existing || existing.readAt) return false;
      const timestamp = now();
      commit({
        ...state,
        databaseNotifications: {
          ...state.databaseNotifications,
          [id]: { ...existing, readAt: timestamp, updatedAt: timestamp },
        },
      });
      return true;
    },

    markAllNotificationsRead(userId) {
      const timestamp = now();
      let count = 0;
      const notifications = { ...state.databaseNotifications };
      for (const n of Object.values(notifications)) {
        if (n.userId === userId && !n.readAt) {
          notifications[n.id] = { ...n, readAt: timestamp, updatedAt: timestamp };
          count++;
        }
      }
      if (count > 0) commit({ ...state, databaseNotifications: notifications });
      return count;
    },

    deleteNotification(id) {
      if (!state.databaseNotifications[id]) return false;
      const notifications = { ...state.databaseNotifications };
      delete notifications[id];
      commit({ ...state, databaseNotifications: notifications });
      return true;
    },

    setSession(patch) {
      commit({ ...state, session: { ...state.session, ...patch } });
    },
    logout() {
      // Clears session only — never domain data (STATE_MANAGEMENT.md §10).
      commit({ ...state, session: { userId: null, panel: state.session.panel, tenantId: null } });
    },
    setTheme(theme) {
      commit({ ...state, preferences: { ...state.preferences, theme } });
    },
    setSidebarCollapsed(collapsed) {
      commit({ ...state, preferences: { ...state.preferences, sidebarCollapsed: collapsed } });
    },
    setTablePreferences(tableId, prefs) {
      const preferences: Preferences = {
        ...state.preferences,
        tables: {
          ...state.preferences.tables,
          [tableId]: { ...state.preferences.tables[tableId], ...prefs },
        },
      };
      commit({ ...state, preferences });
    },

    resetDemoData(profile = state.seedProfile) {
      // Reseed entities + notifications; keep theme + session user (§10).
      const seeded = buildSeed(profile, appVersion);
      const keepUser =
        state.session.userId && seeded.entities.users[state.session.userId]
          ? state.session.userId
          : seeded.session.userId;
      persistenceBlocked = adapter === null;
      recovery = 'none';
      notice = null;
      problems = [];
      commit({
        ...seeded,
        session: { ...seeded.session, userId: keepUser, panel: state.session.panel },
        preferences: { ...seeded.preferences, theme: state.preferences.theme },
      });
      persistNow();
    },

    factoryReset(profile = 'demo') {
      clearStorage(adapter);
      persistenceBlocked = adapter === null;
      recovery = 'none';
      notice = null;
      problems = [];
      commit(buildSeed(profile, appVersion));
      persistNow();
    },
  };

  return store;
}
