/**
 * Derived state / selectors — STATE_MANAGEMENT.md §4.
 * Pure functions of AppState; derived values are never stored.
 */

import type { Address, AppState, Order, Post, Project } from './types';

const live = <T extends { deletedAt?: string | null }>(rows: T[]): T[] =>
  rows.filter((r) => r.deletedAt == null);

/* Nav badges (demo facts VERIFIED — SOURCE CONFIRMED) ----------------- */

export function productsLowStockCount(state: AppState): number {
  return Object.values(state.entities.products).filter((p) => p.qty < p.securityStock).length;
}

export function newOrdersCount(state: AppState): number {
  return live(Object.values(state.entities.orders)).filter((o) => o.status === 'new').length;
}

export function pendingLeaveRequestsCount(state: AppState): number {
  return Object.values(state.entities.leaveRequests).filter((l) => l.status === 'pending').length;
}

export function submittedExpensesCount(state: AppState): number {
  return Object.values(state.entities.expenses).filter((e) => e.status === 'submitted').length;
}

export function activeProjectsCount(state: AppState): number {
  return live(Object.values(state.entities.projects)).filter((p) => p.status === 'active').length;
}

export function inProgressTasksCount(state: AppState): number {
  return Object.values(state.entities.tasks).filter((t) => t.status === 'in_progress').length;
}

export interface NavBadges {
  products: number;
  orders: number;
  leaveRequests: number;
  expenses: number;
  projects: number;
  tasks: number;
}

export function navBadges(state: AppState): NavBadges {
  return {
    products: productsLowStockCount(state),
    orders: newOrdersCount(state),
    leaveRequests: pendingLeaveRequestsCount(state),
    expenses: submittedExpensesCount(state),
    projects: activeProjectsCount(state),
    tasks: inProgressTasksCount(state),
  };
}

export function unreadNotificationCount(state: AppState, userId: string | null): number {
  if (!userId) return 0;
  return Object.values(state.databaseNotifications).filter(
    (n) => n.userId === userId && n.readAt === null,
  ).length;
}

/* Derived record values ------------------------------------------------ */

/** Post Published/Draft is derived from publishedAt (no status column). */
export function postStatus(post: Post, now: Date = new Date()): 'published' | 'draft' {
  if (!post.publishedAt) return 'draft';
  return new Date(post.publishedAt).getTime() <= now.getTime() ? 'published' : 'draft';
}

/** Project progress is derived, not a column. Task-completion based. */
export function projectProgress(state: AppState, project: Project): number {
  const tasks = Object.values(state.entities.tasks).filter((t) => t.projectId === project.id);
  if (tasks.length === 0) {
    return project.estimatedHours > 0
      ? Math.min(100, Math.round((project.actualHours / project.estimatedHours) * 100))
      : 0;
  }
  const done = tasks.filter((t) => t.status === 'completed').length;
  return Math.round((done / tasks.length) * 100);
  // TODO-VERIFY: exact demo progress formula UNVERIFIED in state specs.
}

/** Address full_address generated column: "street, zip city". */
export function addressFullAddress(address: Address): string {
  const parts = [address.street, [address.zip, address.city].filter(Boolean).join(' ')]
    .filter(Boolean);
  return parts.join(', ');
}

/**
 * Order total from line items + shipping.
 * TODO-VERIFY: exact demo formula UNVERIFIED (STATE_MANAGEMENT.md §4);
 * defined once here. Seeded `totalPrice` is kept consistent with this.
 */
export function orderComputedTotal(state: AppState, order: Order): number {
  const items = Object.values(state.entities.orderItems).filter((i) => i.orderId === order.id);
  const sum = items.reduce((acc, i) => acc + i.qty * i.unitPrice, 0);
  return Math.round((sum + order.shippingPrice) * 100) / 100;
}

/** Flagged orders: new >= 3 days, processing >= 7 days (thresholds VERIFIED). */
export function flaggedOrders(state: AppState, now: Date = new Date()): Order[] {
  const ageDays = (iso: string) => (now.getTime() - Date.parse(iso)) / 86_400_000;
  return live(Object.values(state.entities.orders)).filter(
    (o) =>
      (o.status === 'new' && ageDays(o.createdAt) >= 3) ||
      (o.status === 'processing' && ageDays(o.createdAt) >= 7),
  );
}

export function sessionUser(state: AppState) {
  return state.session.userId ? (state.entities.users[state.session.userId] ?? null) : null;
}

export function sessionTenant(state: AppState) {
  return state.session.tenantId ? (state.entities.teams[state.session.tenantId] ?? null) : null;
}
