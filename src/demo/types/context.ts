/** Demo descriptor context: record shape + everything callbacks receive. */

import { type IconName } from '../../components/primitives/Icon';
import {
  type AppState,
  type CollectionName,
} from '../../state/types';
import { type Store } from '../../state/store';

export type DemoRecord = { id: string } & Record<string, unknown>;
export type Navigate = (path: string) => void;

/** Everything a descriptor callback needs: store, state snapshot, router. */
export interface DemoCtx {
  store: Store;
  state: AppState;
  navigate: Navigate;
  /** All records of a collection (soft-deleted excluded unless asked). */
  all: (collection: CollectionName, includeTrashed?: boolean) => DemoRecord[];
  get: (collection: CollectionName, id: unknown) => DemoRecord | null;
  /** Display label of a related record, e.g. rel('brands', r.brandId, 'name'). */
  rel: (collection: CollectionName, id: unknown, field?: string) => string;
  /** Toast via the notifications system (NOTIF-001). */
  toast: (input: {
    title: string;
    body?: string;
    status?: 'success' | 'warning' | 'danger' | 'info' | 'gray';
    icon?: IconName;
  }) => void;
  /** Database notification to the session user (bell). */
  notifyDb: (input: { title: string; body?: string; icon?: IconName }) => void;
}
