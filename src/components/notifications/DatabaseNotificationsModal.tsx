/**
 * DatabaseNotificationsModal & DatabaseNotificationsBell — NOTIF-007
 *
 * Pinned source:
 * - packages/notifications/src/Livewire/DatabaseNotifications.php
 * - packages/notifications/resources/views/database-notifications.blade.php
 * - packages/panels/resources/views/components/sidebar/database-notifications-trigger.blade.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Bell trigger: IconButton + unread Badge (absolute start-full -top-1 ms-1).
 * - Modal: slide-over with heading + unread badge, header actions (mark all read / clear),
 *   flush divided list (divide-y gray-200 / dark white/10), footer pagination.
 * - Loading state: flex justify-center p-6 gray-400/500 spinner container.
 * - Default polling interval: 30000ms ('30s'); null disables.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact unread badge hide-at-0 behavior (§7) — hidden when unreadCount === 0.
 * - Exact mark-as-read-on-action-click behavior (§6).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton) only. Tokens only.
 */

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Badge } from '../primitives/Badge';
import { Button } from '../primitives/Button';
import { EmptyState } from '../primitives/EmptyState';
import { IconButton } from '../primitives/IconButton';
import { LoadingIndicator } from '../primitives/LoadingIndicator';
import { Modal } from '../primitives/Modal';
import { Pagination } from '../primitives/Pagination';
import { DatabaseNotificationItem } from './DatabaseNotification';
import {
  DEFAULT_DB_POLLING_INTERVAL,
  type DatabaseNotificationRecord,
} from './types';

export interface UseDatabaseNotificationsOptions {
  initialItems?: readonly DatabaseNotificationRecord[];
  /** Polling interval in ms (default 30000; null disables polling) */
  pollInterval?: number | null;
  /** Optional async refresh source (no invented backend — caller supplies) */
  onPoll?: () => Promise<DatabaseNotificationRecord[]> | DatabaseNotificationRecord[];
}

export function useDatabaseNotifications({
  initialItems = [],
  pollInterval = DEFAULT_DB_POLLING_INTERVAL,
  onPoll,
}: UseDatabaseNotificationsOptions = {}) {
  const [items, setItems] = useState<DatabaseNotificationRecord[]>(() => [...initialItems]);
  const [loading, setLoading] = useState(false);

  const unreadCount = useMemo(
    () => items.filter((item) => item.readAt === null).length,
    [items]
  );

  const refresh = useCallback(async () => {
    if (!onPoll) return;
    setLoading(true);
    try {
      const next = await onPoll();
      setItems(next);
    } finally {
      setLoading(false);
    }
  }, [onPoll]);

  useEffect(() => {
    if (!onPoll || pollInterval === null || pollInterval <= 0) return;
    const timer = window.setInterval(() => {
      void refresh();
    }, pollInterval);
    return () => window.clearInterval(timer);
  }, [onPoll, pollInterval, refresh]);

  const addNotification = useCallback((record: DatabaseNotificationRecord) => {
    setItems((prev) => [record, ...prev.filter((i) => i.id !== record.id)]);
  }, []);

  const markAsRead = useCallback((id: string) => {
    const now = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, readAt: item.readAt ?? now } : item))
    );
  }, []);

  const markAsUnread = useCallback((id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, readAt: null } : item))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    const now = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) => (item.readAt === null ? { ...item, readAt: now } : item))
    );
  }, []);

  const removeNotification = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearNotifications = useCallback(() => {
    setItems([]);
  }, []);

  return {
    items,
    setItems,
    loading,
    unreadCount,
    refresh,
    addNotification,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    removeNotification,
    clearNotifications,
  };
}

export interface DatabaseNotificationsModalProps {
  open: boolean;
  onClose: () => void;
  items: readonly DatabaseNotificationRecord[];
  loading?: boolean;
  paginated?: boolean;
  perPage?: number;
  onMarkAsRead?: (id: string) => void;
  onMarkAsUnread?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onRemove?: (id: string) => void;
  onClearAll?: () => void;
  heading?: string;
}

export function DatabaseNotificationsModal({
  open,
  onClose,
  items,
  loading = false,
  paginated = true,
  perPage = 5,
  onMarkAsRead,
  onMarkAsUnread,
  onMarkAllAsRead,
  onRemove,
  onClearAll,
  heading = 'Notifications',
}: DatabaseNotificationsModalProps) {
  const [page, setPage] = useState(1);

  const unreadCount = useMemo(
    () => items.filter((item) => item.readAt === null).length,
    [items]
  );

  const pageCount = paginated ? Math.max(1, Math.ceil(items.length / perPage)) : 1;
  const safePage = Math.min(page, pageCount);

  useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const visibleItems = paginated
    ? items.slice((safePage - 1) * perPage, safePage * perPage)
    : items;

  const headingNode = (
    <span className="fi-no-db-heading-badge">
      <span>{heading}</span>
      {unreadCount > 0 && (
        <span className="fi-no-db-heading-badge-ctn">
          <Badge color="primary" size="sm">
            {unreadCount}
          </Badge>
        </span>
      )}
    </span>
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      slideOver
      width="md"
      stickyHeader
      stickyFooter={paginated && pageCount > 1}
      heading={headingNode}
      description={
        items.length > 0 && (onMarkAllAsRead || onClearAll) ? (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {unreadCount > 0 && onMarkAllAsRead && (
              <Button size="xs" color="gray" onClick={onMarkAllAsRead}>
                Mark all as read
              </Button>
            )}
            {onClearAll && (
              <Button size="xs" color="danger" outlined onClick={onClearAll}>
                Clear all
              </Button>
            )}
          </div>
        ) : undefined
      }
      footer={
        paginated && pageCount > 1 ? (
          <Pagination
            page={safePage}
            pageCount={pageCount}
            total={items.length}
            perPage={perPage}
            simple
            onPageChange={setPage}
          />
        ) : undefined
      }
    >
      {loading ? (
        <div className="fi-no-db-loading">
          <LoadingIndicator />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          contained={false}
          icon="o-bell-slash"
          iconColor="gray"
          heading="No notifications"
          description="Please check again later."
        />
      ) : (
        <div className="fi-no-db-list">
          {visibleItems.map((record) => (
            <DatabaseNotificationItem
              key={record.id}
              record={record}
              onMarkAsRead={onMarkAsRead}
              onMarkAsUnread={onMarkAsUnread}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </Modal>
  );
}

export interface DatabaseNotificationsBellProps
  extends Omit<DatabaseNotificationsModalProps, 'open' | 'onClose'> {
  /** Custom trigger element override */
  trigger?: (props: { unreadCount: number; onClick: () => void }) => ReactNode;
  /** Accessible trigger label */
  label?: string;
}

export function DatabaseNotificationsBell({
  trigger,
  label = 'Open notifications',
  items,
  ...modalProps
}: DatabaseNotificationsBellProps) {
  const [open, setOpen] = useState(false);
  const unreadCount = useMemo(
    () => items.filter((item) => item.readAt === null).length,
    [items]
  );

  return (
    <>
      {trigger ? (
        trigger({ unreadCount, onClick: () => setOpen(true) })
      ) : (
        <span className="fi-no-db-trigger">
          <IconButton
            icon="o-bell"
            color="gray"
            size="md"
            label={label}
            onClick={() => setOpen(true)}
          />
          {unreadCount > 0 && (
            <span className="fi-no-db-trigger-badge">
              <Badge color="primary" size="sm">
                {unreadCount}
              </Badge>
            </span>
          )}
        </span>
      )}

      <DatabaseNotificationsModal
        open={open}
        onClose={() => setOpen(false)}
        items={items}
        {...modalProps}
      />
    </>
  );
}
