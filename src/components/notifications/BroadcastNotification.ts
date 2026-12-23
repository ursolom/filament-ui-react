/**
 * BroadcastNotification — NOTIF-004
 *
 * Pinned source:
 * - packages/notifications/src/BroadcastNotification.php
 * - packages/notifications/src/Livewire/Notifications.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Transport contract feeding incoming broadcast payloads to the same toast store,
 *   deduped by notification id, with optional DB refresh trigger.
 * - Demo admin panel has NO broadcasting config -> feature flag defaults to false.
 *
 * - Panel API: broadcasting(bool) / hasBroadcasting()
 *   (Panel/Concerns/HasBroadcasting.php:11-20), default true upstream.
 * - No WebSocket / Echo / Reverb server is invented in this frontend-only build.
 *   Callers inject an optional BroadcastChannelAdapter when wiring a real transport.
 */

import type { ToastInput } from './NotificationProvider';
import { MAX_NOTIFICATION_NODES, type NotificationPayload } from './types';

export const DEFAULT_BROADCAST_ENABLED = false;

export interface BroadcastEventMessage {
  channel: string;
  notifications: NotificationPayload[];
  shouldRefreshDatabase?: boolean;
}

export interface BroadcastChannelAdapter {
  subscribe: (
    channel: string,
    handler: (payload: NotificationPayload | readonly NotificationPayload[]) => void
  ) => () => void;
}

export interface BroadcastSubscriptionOptions {
  /** Feature flag (default false — matches demo repo) */
  enabled?: boolean;
  /** User private channel name */
  channel: string;
  /** Optional real WebSocket/Echo/Reverb adapter (none invented by default) */
  adapter?: BroadcastChannelAdapter;
  /** Toast dispatcher (from useNotifications().pushBroadcast) */
  onNotification: (payload: ToastInput) => void;
  /** Optional database notifications refresh hook */
  onDatabaseRefresh?: () => void;
}

/**
 * Creates a deduplicated broadcast handler matching Livewire handleBroadcastNotification(s).
 */
export function createBroadcastHandler(options: {
  onNotification: (payload: ToastInput) => void;
  onDatabaseRefresh?: () => void;
}) {
  const seenIds = new Set<string>();

  return (payload: NotificationPayload | readonly NotificationPayload[]) => {
    const list = Array.isArray(payload) ? payload : [payload];
    let pushedAny = false;

    for (const item of list) {
      if (!item?.id || seenIds.has(item.id)) continue;
      seenIds.add(item.id);
      // Bound dedupe memory like the toast stack cap (FIFO eviction).
      if (seenIds.size > MAX_NOTIFICATION_NODES) {
        const oldest = seenIds.values().next().value;
        if (oldest !== undefined) seenIds.delete(oldest);
      }
      options.onNotification(item);
      pushedAny = true;
    }

    if (pushedAny && options.onDatabaseRefresh) {
      options.onDatabaseRefresh();
    }
  };
}

/**
 * Subscribes to an optional BroadcastChannelAdapter behind a feature flag.
 * Returns a cleanup function; no-op when disabled or when no adapter is supplied.
 */
export function subscribeBroadcastNotifications({
  enabled = DEFAULT_BROADCAST_ENABLED,
  channel,
  adapter,
  onNotification,
  onDatabaseRefresh,
}: BroadcastSubscriptionOptions): () => void {
  if (!enabled || !adapter) {
    return () => {};
  }
  const handler = createBroadcastHandler({ onNotification, onDatabaseRefresh });
  return adapter.subscribe(channel, handler);
}
