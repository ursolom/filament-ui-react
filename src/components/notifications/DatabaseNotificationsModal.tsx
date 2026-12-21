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
 * - Modal: slide-over md; with notifications custom header (heading + xs unread
 *   badge + link header actions), sticky header, flush list content (p-0),
 *   pagination footer slot (pt-6, simplePaginate 50), window autofocus;
 *   empty = centered gray bell-slash icon + heading/description, no content.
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
import { Actions } from '../primitives/Actions';
import { Badge } from '../primitives/Badge';
import { IconButton } from '../primitives/IconButton';
import { Link } from '../primitives/Link';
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
  perPage = 50,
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

  // Source structure (database-notifications.blade.php): with notifications
  // a custom header (heading + xs unread badge + link header actions),
  // sticky header, flush list content, pagination footer slot; empty is a
  // centered icon/heading/description modal with no content or footer.
  const hasNotifications = items.length > 0 || loading;

  if (!hasNotifications) {
    return (
      <Modal
        open={open}
        onClose={onClose}
        slideOver
        width="md"
        alignment="center"
        autofocus="window"
        icon="o-bell-slash"
        iconColor="gray"
        heading="No notifications"
        description="Please check again later."
      />
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      slideOver
      width="md"
      stickyHeader
      autofocus="window"
      ariaLabelledBy="database-notifications.heading"
      contentClassName="fi-no-db-content"
      header={
        <div>
          <h2 id="database-notifications.heading" className="fi-modal-heading">
            {heading}
            {unreadCount > 0 && (
              <Badge color="primary" size="xs" className="ms-2 align-middle">
                {unreadCount}
              </Badge>
            )}
          </h2>
          {(onMarkAllAsRead || onClearAll) && (
            <Actions className="fi-no-db-header-actions">
              {unreadCount > 0 && onMarkAllAsRead && (
                <Link color="primary" onClick={onMarkAllAsRead}>
                  Mark all as read
                </Link>
              )}
              {onClearAll && (
                <Link color="danger" onClick={onClearAll}>
                  Clear all
                </Link>
              )}
            </Actions>
          )}
        </div>
      }
      footerSlot={
        paginated && pageCount > 1 ? (
          <div className="fi-no-db-footer">
            <Pagination
              page={safePage}
              pageCount={pageCount}
              total={items.length}
              perPage={perPage}
              simple
              onPageChange={setPage}
            />
          </div>
        ) : undefined
      }
    >
      {loading && items.length === 0 ? (
        <div className="fi-no-db-loading" role="status" aria-busy="true">
          <LoadingIndicator />
        </div>
      ) : (
        <div className="fi-no-db-list" role="list" aria-label={heading}>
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
