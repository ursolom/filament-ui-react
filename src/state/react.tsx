/**
 * React binding for the domain store: context provider + hooks built on
 * useSyncExternalStore. The store itself (store.ts) has no React/DOM
 * dependency; this file is the only React-aware part of src/state/.
 *
 * Usage:
 *   <StoreProvider>…</StoreProvider>            // browser localStorage
 *   <StoreProvider adapter={memoryAdapter}>…    // tests / smoke
 *   const products = useCollection('products', { search, searchFields: ['name'] });
 *   const order = useRecord('orders', orderId);
 *   const items = useRelated('orders', order, 'items');
 *   const store = useStore(); store.create('products', { … });
 *
 * The provider does not touch App.tsx wiring — the app shell mounts it
 * when Phase 6 screens land. Recovery notices (corrupt storage etc.) are
 * exposed via usePersistenceStatus() for a callout/banner.
 */

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createStore, type PersistenceStatus, type Store, type StoreOptions } from './store';
import type { AppState, CollectionName, EntityMap } from './types';
import { queryCollection, type QueryOptions, type QueryResult } from './query';
import { resolveRelated } from './relationships';

const StoreContext = createContext<Store | null>(null);

/**
 * Resource API client (scoped, paginated loads + per-record
 * mutation sync), re-exported here so client components can import
 * it next to the hooks. See apiSync.ts.
 */
export {
  getApiClient,
  loadCollection,
  loadFullCollection,
  loadNotifications,
  loadRecord,
  loadStats,
  type ApiClient,
  type CollectionPage,
  type CollectionQuery,
} from './apiSync';

export interface StoreProviderProps extends StoreOptions {
  /** Pre-built store (tests); otherwise one is created from the options. */
  store?: Store;
  children: ReactNode;
}

export function StoreProvider({ store: provided, children, ...options }: StoreProviderProps) {
  const [store] = useState<Store>(() => provided ?? createStore(options));
  useEffect(() => {
    let stop: (() => void) | undefined;
    import('./apiSync').then((m) => { stop = m.startApiSync(store); }).catch(() => undefined);
    return () => stop?.();
  }, [store]);
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside <StoreProvider>');
  return store;
}

/** Whole app state; re-renders on any domain change. Prefer narrower hooks. */
export function useAppState(): AppState {
  const store = useStore();
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

/**
 * Selector hook. The selector must return a stable reference for unchanged
 * input (e.g. a collection map or a record), otherwise use useCollection.
 */
export function useSelector<T>(selector: (state: AppState) => T): T {
  const store = useStore();
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState()),
  );
}

export function usePersistenceStatus(): PersistenceStatus {
  const store = useStore();
  const state = useAppState();
  // Status changes ride along with state commits / save failures.
  return useMemo(() => store.persistenceStatus(), [store, state]);
}

/** Filtered/sorted/searched rows for a collection (unpaginated). */
export function useCollection<K extends CollectionName>(
  collection: K,
  options: Omit<QueryOptions<EntityMap[K]>, 'page' | 'perPage'> = {},
): EntityMap[K][] {
  const map = useSelector((state) => state.entities[collection]);
  const optionsKey = JSON.stringify(options, (_key, value) =>
    typeof value === 'function' ? undefined : value,
  );
  return useMemo(
    () => queryCollection(map, options).rows,
    // optionsKey captures serialisable options; predicate identity is the
    // caller's responsibility (wrap in useCallback for stable filtering).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [map, optionsKey, options.filter, options.sortBy],
  );
}

/** Paginated query result for a collection. */
export function useQuery<K extends CollectionName>(
  collection: K,
  options: QueryOptions<EntityMap[K]> = {},
): QueryResult<EntityMap[K]> {
  const map = useSelector((state) => state.entities[collection]);
  const optionsKey = JSON.stringify(options, (_key, value) =>
    typeof value === 'function' ? undefined : value,
  );
  return useMemo(
    () => queryCollection(map, options),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [map, optionsKey, options.filter, options.sortBy],
  );
}

/** Single record by id, or null. */
export function useRecord<K extends CollectionName>(
  collection: K,
  id: string | null | undefined,
): EntityMap[K] | null {
  return useSelector((state) =>
    id ? (state.entities[collection][id] ?? null) : null,
  );
}

/**
 * Related record(s) via the relationship registry
 * (belongsTo/morphOne -> record|null, hasMany/manyToMany/morphMany -> array).
 */
export function useRelated(
  collection: CollectionName,
  record: { id: string } | null | undefined,
  relationName: string,
): unknown {
  const state = useAppState();
  return useMemo(
    () => (record ? resolveRelated(state, collection, record, relationName) : null),
    [state, collection, record, relationName],
  );
}

export function useSession() {
  return useSelector((state) => state.session);
}

export function usePreferences() {
  return useSelector((state) => state.preferences);
}
