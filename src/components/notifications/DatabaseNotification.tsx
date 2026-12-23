/**
 * DatabaseNotification — NOTIF-003
 *
 * Pinned source:
 * - packages/notifications/src/DatabaseNotification.php
 * - packages/notifications/resources/css/database-notifications.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Payload identical shape to flash notification (title/body/icon/status/actions/date).
 * - Rendered as inline <Notification inline> inside modal list.
 * - Unread indicator: before: absolute start-0 w-0.5 (2px) h-full bg-primary-600 dark:bg-primary-500.
 * - Relative date via formatNotificationDate.
 *
 * Cursor contract:
 * - Mark read/unread and remove action buttons use cursor-pointer + focus-visible ring.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon) only. Tokens only.
 */

import { Notification } from './Notification';
import { formatNotificationDate, type DatabaseNotificationRecord } from './types';

export interface DatabaseNotificationItemProps {
  record: DatabaseNotificationRecord;
  /** Mark this record as read */
  onMarkAsRead?: (id: string) => void;
  /** Mark this record as unread */
  onMarkAsUnread?: (id: string) => void;
  /** Remove this record */
  onRemove?: (id: string) => void;
}

export function DatabaseNotificationItem({
  record,
  onMarkAsRead,
  onMarkAsUnread,
  onRemove,
}: DatabaseNotificationItemProps) {
  const isUnread = record.readAt === null;
  const displayDate = record.data.date ?? formatNotificationDate(record.createdAt);

  const interactive = Boolean(onMarkAsRead && isUnread);
  return (
    <div
      className={[
        'fi-no-db-item',
        isUnread ? 'fi-no-db-item-unread' : '',
        interactive ? 'fi-no-db-item-interactive' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={
        interactive
          ? (event) => {
              // Row click marks read; clicks on actions/links/buttons
              // inside keep their own behaviour (keyboard path is the
              // explicit Mark-as-read button in the footer).
              if ((event.target as HTMLElement).closest('a, button')) return;
              onMarkAsRead?.(record.id);
            }
          : undefined
      }
    >
      <Notification
        inline
        title={record.data.title}
        date={displayDate}
        body={record.data.body}
        status={record.data.status}
        icon={record.data.icon}
        iconColor={record.data.iconColor}
        // Action clicks must not fall through to onClose here: onClose
        // removes the record, so an action would delete it.
        actions={record.data.actions?.map((action) => ({ ...action, close: false }))}
        closeButton={Boolean(onRemove)}
        closeLabel="Remove notification"
        onClose={onRemove ? () => onRemove(record.id) : undefined}
        footer={
          onMarkAsRead || onMarkAsUnread ? (
            <div className="flex flex-wrap items-center gap-3">
              {isUnread && onMarkAsRead && (
                <button
                  type="button"
                  className="fi-no-db-action-link border-0 bg-transparent p-0"
                  onClick={() => onMarkAsRead(record.id)}
                >
                  Mark as read
                </button>
              )}
              {!isUnread && onMarkAsUnread && (
                <button
                  type="button"
                  className="fi-no-db-action-link border-0 bg-transparent p-0"
                  onClick={() => onMarkAsUnread(record.id)}
                >
                  Mark as unread
                </button>
              )}
            </div>
          ) : undefined
        }
      />
    </div>
  );
}
