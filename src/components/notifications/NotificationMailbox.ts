/**
 * NotificationMailbox — NOTIF-005
 *
 * Pinned source:
 * - packages/notifications/src/NotificationMailbox.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - NOT a UI component — zero Blade view, zero CSS.
 * - Transport queue with push(), pull(batches), tryPull(), rotateScope(preservePublished),
 *   flush(batch?), hasPending(), hasPublished().
 * - Prevents duplicate toasts across morphs/redirects.
 * - Enforces MAX_NOTIFICATION_NODES = 100 cap.
 *
 * Client-side React translation: in-memory batched queue draining into NotificationProvider
 * (no server session/backend calls).
 */

import { MAX_NOTIFICATION_NODES, type NotificationPayload } from './types';

export interface NotificationMailboxBatch {
  scope: string;
  notifications: NotificationPayload[];
}

export class NotificationMailbox {
  private pending = new Map<string, NotificationPayload[]>();
  private published = new Map<string, NotificationPayload[]>();
  private activeScope = 'default';

  push(notification: NotificationPayload, scope = this.activeScope): void {
    const queue = this.pending.get(scope) ?? [];
    if (queue.some((item) => item.id === notification.id)) {
      return;
    }
    const next = [...queue, notification];
    if (next.length > MAX_NOTIFICATION_NODES) {
      next.splice(0, next.length - MAX_NOTIFICATION_NODES);
    }
    this.pending.set(scope, next);
  }

  pull(scopes?: readonly string[]): NotificationPayload[] {
    const targetScopes = scopes ?? Array.from(this.pending.keys());
    const drained: NotificationPayload[] = [];
    const seen = new Set<string>();

    for (const scope of targetScopes) {
      const items = this.pending.get(scope);
      if (!items || items.length === 0) continue;

      const pub = this.published.get(scope) ?? [];
      for (const item of items) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        drained.push(item);
        if (!pub.some((p) => p.id === item.id)) {
          pub.push(item);
        }
      }
      if (pub.length > MAX_NOTIFICATION_NODES) {
        pub.splice(0, pub.length - MAX_NOTIFICATION_NODES);
      }
      this.published.set(scope, pub);
      this.pending.delete(scope);
    }

    return drained;
  }

  tryPull(scope = this.activeScope): NotificationPayload[] {
    if (!this.hasPending(scope)) return [];
    return this.pull([scope]);
  }

  rotateScope(nextScope: string, preservePublished = false): void {
    if (!preservePublished) {
      this.published.delete(this.activeScope);
    }
    this.activeScope = nextScope;
  }

  flush(scope?: string): void {
    if (scope) {
      this.pending.delete(scope);
      this.published.delete(scope);
    } else {
      this.pending.clear();
      this.published.clear();
    }
  }

  hasPending(scope?: string): boolean {
    if (scope) {
      return (this.pending.get(scope)?.length ?? 0) > 0;
    }
    for (const list of this.pending.values()) {
      if (list.length > 0) return true;
    }
    return false;
  }

  hasPublished(scope?: string): boolean {
    if (scope) {
      return (this.published.get(scope)?.length ?? 0) > 0;
    }
    for (const list of this.published.values()) {
      if (list.length > 0) return true;
    }
    return false;
  }

  getActiveScope(): string {
    return this.activeScope;
  }
}

export const defaultNotificationMailbox = new NotificationMailbox();
