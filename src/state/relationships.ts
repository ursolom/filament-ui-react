/**
 * Relationship registry + resolution helpers — DEMO_RELATIONSHIPS.md §1
 * (VERIFIED — SOURCE CONFIRMED). Foreign keys exactly as in the demo,
 * including the two morphs (comments, addresses) and the two self-trees
 * (product categories, departments).
 *
 * Delete behaviour per relationship is in store.ts, following
 * LOCALSTORAGE_CONTRACT.md §8 (demo FK behaviour itself is UNVERIFIED).
 */

import type {
  AppState,
  CollectionName,
  DatabaseNotification,
  EntityMap,
  Payment,
} from './types';

export type RelationKind = 'belongsTo' | 'hasMany' | 'manyToMany' | 'morphMany' | 'morphOne';

export interface RelationDescriptor {
  /** Relation name as used by useRelated / resolveRelated, e.g. 'products'. */
  name: string;
  kind: RelationKind;
  /** Target collection. */
  target: CollectionName;
  /** FK field on the source (belongsTo) or on the target (hasMany). */
  foreignKey?: string;
  /** Id-array field on the source (manyToMany owner side). */
  idArrayField?: string;
  /** Morph type tag stored on the target (morphMany/morphOne). */
  morphType?: string;
  /** For reverse manyToMany: collection holding the id array. */
  reverseOwner?: CollectionName;
  reverseIdArrayField?: string;
}

/**
 * Every documented relation. Many-to-many id arrays live on one owner side
 * only; the reverse direction is declared with `reverseOwner` and resolved
 * by scanning the owner collection.
 */
export const RELATIONSHIPS: Record<CollectionName, RelationDescriptor[]> = {
  users: [
    { name: 'teams', kind: 'manyToMany', target: 'teams', idArrayField: 'teamIds' },
  ],
  teams: [
    {
      name: 'users', kind: 'manyToMany', target: 'users',
      reverseOwner: 'users', reverseIdArrayField: 'teamIds',
    },
  ],
  brands: [
    { name: 'products', kind: 'hasMany', target: 'products', foreignKey: 'brandId' },
    { name: 'addresses', kind: 'manyToMany', target: 'addresses', idArrayField: 'addressIds' },
  ],
  productCategories: [
    { name: 'parent', kind: 'belongsTo', target: 'productCategories', foreignKey: 'parentId' },
    { name: 'children', kind: 'hasMany', target: 'productCategories', foreignKey: 'parentId' },
    {
      name: 'products', kind: 'manyToMany', target: 'products',
      reverseOwner: 'products', reverseIdArrayField: 'categoryIds',
    },
  ],
  products: [
    { name: 'brand', kind: 'belongsTo', target: 'brands', foreignKey: 'brandId' },
    { name: 'categories', kind: 'manyToMany', target: 'productCategories', idArrayField: 'categoryIds' },
    { name: 'comments', kind: 'morphMany', target: 'comments', morphType: 'Product' },
    { name: 'orderItems', kind: 'hasMany', target: 'orderItems', foreignKey: 'productId' },
  ],
  customers: [
    { name: 'addresses', kind: 'manyToMany', target: 'addresses', idArrayField: 'addressIds' },
    { name: 'orders', kind: 'hasMany', target: 'orders', foreignKey: 'customerId' },
    { name: 'comments', kind: 'hasMany', target: 'comments', foreignKey: 'customerId' },
    // hasManyThrough Payment via Order — see customerPayments().
  ],
  orders: [
    { name: 'customer', kind: 'belongsTo', target: 'customers', foreignKey: 'customerId' },
    { name: 'items', kind: 'hasMany', target: 'orderItems', foreignKey: 'orderId' },
    { name: 'payments', kind: 'hasMany', target: 'payments', foreignKey: 'orderId' },
    { name: 'address', kind: 'morphOne', target: 'orderAddresses', morphType: 'Order' },
  ],
  orderItems: [
    { name: 'order', kind: 'belongsTo', target: 'orders', foreignKey: 'orderId' },
    { name: 'product', kind: 'belongsTo', target: 'products', foreignKey: 'productId' },
  ],
  orderAddresses: [
    { name: 'order', kind: 'belongsTo', target: 'orders', foreignKey: 'addressableId' },
  ],
  payments: [
    { name: 'order', kind: 'belongsTo', target: 'orders', foreignKey: 'orderId' },
  ],
  addresses: [
    {
      name: 'customers', kind: 'manyToMany', target: 'customers',
      reverseOwner: 'customers', reverseIdArrayField: 'addressIds',
    },
    {
      name: 'brands', kind: 'manyToMany', target: 'brands',
      reverseOwner: 'brands', reverseIdArrayField: 'addressIds',
    },
  ],
  authors: [
    { name: 'posts', kind: 'hasMany', target: 'posts', foreignKey: 'authorId' },
  ],
  postCategories: [
    { name: 'posts', kind: 'hasMany', target: 'posts', foreignKey: 'postCategoryId' },
  ],
  posts: [
    { name: 'author', kind: 'belongsTo', target: 'authors', foreignKey: 'authorId' },
    { name: 'category', kind: 'belongsTo', target: 'postCategories', foreignKey: 'postCategoryId' },
    { name: 'comments', kind: 'morphMany', target: 'comments', morphType: 'Post' },
  ],
  comments: [
    { name: 'customer', kind: 'belongsTo', target: 'customers', foreignKey: 'customerId' },
    // morphTo commentable (Product | Post) — see commentable().
  ],
  departments: [
    { name: 'parent', kind: 'belongsTo', target: 'departments', foreignKey: 'parentId' },
    { name: 'children', kind: 'hasMany', target: 'departments', foreignKey: 'parentId' },
    { name: 'employees', kind: 'hasMany', target: 'employees', foreignKey: 'departmentId' },
    { name: 'projects', kind: 'hasMany', target: 'projects', foreignKey: 'departmentId' },
  ],
  employees: [
    { name: 'department', kind: 'belongsTo', target: 'departments', foreignKey: 'departmentId' },
    { name: 'leaveRequests', kind: 'hasMany', target: 'leaveRequests', foreignKey: 'employeeId' },
    { name: 'approvedLeaveRequests', kind: 'hasMany', target: 'leaveRequests', foreignKey: 'approverId' },
    { name: 'tasks', kind: 'hasMany', target: 'tasks', foreignKey: 'assignedTo' },
    { name: 'timesheets', kind: 'hasMany', target: 'timesheets', foreignKey: 'employeeId' },
    { name: 'expenses', kind: 'hasMany', target: 'expenses', foreignKey: 'employeeId' },
  ],
  leaveRequests: [
    { name: 'employee', kind: 'belongsTo', target: 'employees', foreignKey: 'employeeId' },
    { name: 'approver', kind: 'belongsTo', target: 'employees', foreignKey: 'approverId' },
  ],
  projects: [
    { name: 'department', kind: 'belongsTo', target: 'departments', foreignKey: 'departmentId' },
    { name: 'tasks', kind: 'hasMany', target: 'tasks', foreignKey: 'projectId' },
    { name: 'timesheets', kind: 'hasMany', target: 'timesheets', foreignKey: 'projectId' },
    { name: 'expenses', kind: 'hasMany', target: 'expenses', foreignKey: 'projectId' },
  ],
  tasks: [
    { name: 'project', kind: 'belongsTo', target: 'projects', foreignKey: 'projectId' },
    { name: 'assignee', kind: 'belongsTo', target: 'employees', foreignKey: 'assignedTo' },
    { name: 'timesheets', kind: 'hasMany', target: 'timesheets', foreignKey: 'taskId' },
  ],
  timesheets: [
    { name: 'employee', kind: 'belongsTo', target: 'employees', foreignKey: 'employeeId' },
    { name: 'project', kind: 'belongsTo', target: 'projects', foreignKey: 'projectId' },
    { name: 'task', kind: 'belongsTo', target: 'tasks', foreignKey: 'taskId' },
  ],
  expenses: [
    { name: 'employee', kind: 'belongsTo', target: 'employees', foreignKey: 'employeeId' },
    { name: 'project', kind: 'belongsTo', target: 'projects', foreignKey: 'projectId' },
    { name: 'approvedByEmployee', kind: 'belongsTo', target: 'employees', foreignKey: 'approvedBy' },
    { name: 'lines', kind: 'hasMany', target: 'expenseLines', foreignKey: 'expenseId' },
  ],
  expenseLines: [
    { name: 'expense', kind: 'belongsTo', target: 'expenses', foreignKey: 'expenseId' },
  ],
};

export function getRelation(
  collection: CollectionName,
  name: string,
): RelationDescriptor | undefined {
  return RELATIONSHIPS[collection].find((r) => r.name === name);
}

type AnyRecord = { id: string } & Record<string, unknown>;

function rows(state: AppState, collection: CollectionName): AnyRecord[] {
  return Object.values(state.entities[collection]) as unknown as AnyRecord[];
}

/** Resolve a belongsTo relation; null when FK is null or dangling. */
export function belongsTo<T extends CollectionName>(
  state: AppState,
  target: T,
  foreignKeyValue: string | null | undefined,
): EntityMap[T] | null {
  if (!foreignKeyValue) return null;
  return state.entities[target][foreignKeyValue] ?? null;
}

/** Resolve a hasMany relation by FK on the target rows. */
export function hasMany<T extends CollectionName>(
  state: AppState,
  target: T,
  foreignKey: string,
  ownerId: string,
): EntityMap[T][] {
  return rows(state, target).filter(
    (row) => row[foreignKey] === ownerId,
  ) as unknown as EntityMap[T][];
}

/** Resolve a manyToMany relation from the owner's id array. */
export function manyToMany<T extends CollectionName>(
  state: AppState,
  target: T,
  ids: readonly string[],
): EntityMap[T][] {
  const map = state.entities[target];
  const out: EntityMap[T][] = [];
  for (const id of ids) {
    const row = map[id];
    if (row) out.push(row);
  }
  return out;
}

/** Reverse manyToMany: owners whose id array contains `id`. */
export function manyToManyReverse<T extends CollectionName>(
  state: AppState,
  ownerCollection: T,
  idArrayField: string,
  id: string,
): EntityMap[T][] {
  return rows(state, ownerCollection).filter((row) => {
    const ids = row[idArrayField];
    return Array.isArray(ids) && ids.includes(id);
  }) as unknown as EntityMap[T][];
}

/** Morph-many comments for a Product/Post (or any morph target). */
export function morphMany<T extends CollectionName>(
  state: AppState,
  target: T,
  morphType: string,
  ownerId: string,
): EntityMap[T][] {
  return rows(state, target).filter(
    (row) => row.commentableType === morphType && row.commentableId === ownerId,
  ) as unknown as EntityMap[T][];
}

/**
 * Generic relation resolution by descriptor name.
 * Returns a single record (or null) for belongsTo/morphOne, an array otherwise.
 */
export function resolveRelated(
  state: AppState,
  collection: CollectionName,
  record: { id: string },
  relationName: string,
): unknown {
  const relation = getRelation(collection, relationName);
  if (!relation) {
    throw new Error(`Unknown relation "${relationName}" on ${collection}`);
  }
  const source = record as AnyRecord;
  switch (relation.kind) {
    case 'belongsTo':
      return belongsTo(state, relation.target, source[relation.foreignKey!] as string | null);
    case 'hasMany':
      return hasMany(state, relation.target, relation.foreignKey!, record.id);
    case 'manyToMany': {
      if (relation.idArrayField) {
        const ids = source[relation.idArrayField];
        return manyToMany(state, relation.target, Array.isArray(ids) ? (ids as string[]) : []);
      }
      return manyToManyReverse(
        state,
        relation.reverseOwner!,
        relation.reverseIdArrayField!,
        record.id,
      );
    }
    case 'morphMany':
      return morphMany(state, relation.target, relation.morphType!, record.id);
    case 'morphOne': {
      const found = rows(state, relation.target).find(
        (row) => row.addressableType === relation.morphType && row.addressableId === record.id,
      );
      return found ?? null;
    }
  }
}

/** Customer hasManyThrough Payment via Order (DEMO_RELATIONSHIPS.md §1). */
export function customerPayments(state: AppState, customerId: string): Payment[] {
  const orderIds = new Set(
    Object.values(state.entities.orders)
      .filter((o) => o.customerId === customerId)
      .map((o) => o.id),
  );
  return Object.values(state.entities.payments).filter((p) => orderIds.has(p.orderId));
}

/** Comment morphTo commentable (Product | Post). */
export function commentable(
  state: AppState,
  comment: { commentableType: 'Product' | 'Post'; commentableId: string },
): EntityMap['products'] | EntityMap['posts'] | null {
  return comment.commentableType === 'Product'
    ? (state.entities.products[comment.commentableId] ?? null)
    : (state.entities.posts[comment.commentableId] ?? null);
}

/** Database notifications for a user, newest first. */
export function notificationsForUser(
  state: AppState,
  userId: string,
): DatabaseNotification[] {
  return Object.values(state.databaseNotifications)
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
