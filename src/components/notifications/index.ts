/**
 * Phase 3 — Notifications Barrel Exports (7/7)
 *
 * Citations:
 * - NOTIF-001 NotificationOverview      (notification-overview.md)
 * - NOTIF-002 Notification              (notification.md)
 * - NOTIF-003 DatabaseNotification      (database-notification.md)
 * - NOTIF-004 BroadcastNotification     (broadcast-notification.md)
 * - NOTIF-005 NotificationMailbox       (notification-mailbox.md)
 * - NOTIF-006 LivewireNotifications     (livewire-notifications.md)
 * - NOTIF-007 DatabaseNotificationsModal (database-notifications-modal.md)
 */

// Register this category's Heroicons (tree-shakeable named imports).
import './icon-registry';


export { Notification, type NotificationProps } from './Notification';

export {
  NotificationProvider,
  ToastViewport,
  useNotifications,
  type NotificationContextValue,
  type NotificationProviderProps,
  type ToastInput,
  type ToastViewportProps,
} from './NotificationProvider';

export {
  DatabaseNotificationItem,
  type DatabaseNotificationItemProps,
} from './DatabaseNotification';

export {
  DatabaseNotificationsBell,
  DatabaseNotificationsModal,
  useDatabaseNotifications,
  type DatabaseNotificationsBellProps,
  type DatabaseNotificationsModalProps,
  type UseDatabaseNotificationsOptions,
} from './DatabaseNotificationsModal';

export {
  createBroadcastHandler,
  DEFAULT_BROADCAST_ENABLED,
  subscribeBroadcastNotifications,
  type BroadcastChannelAdapter,
  type BroadcastEventMessage,
  type BroadcastSubscriptionOptions,
} from './BroadcastNotification';

export {
  defaultNotificationMailbox,
  NotificationMailbox,
  type NotificationMailboxBatch,
} from './NotificationMailbox';

export {
  DEFAULT_DB_POLLING_INTERVAL,
  DEFAULT_NOTIFICATION_DURATION,
  formatNotificationDate,
  generateNotificationId,
  MAX_NOTIFICATION_NODES,
  NOTIFICATION_TRANSITION_MS,
  resolveStatusColor,
  resolveStatusIcon,
  type DatabaseNotificationRecord,
  type NotificationAction,
  type NotificationAlignment,
  type NotificationPayload,
  type NotificationStatus,
  type NotificationVerticalAlignment,
} from './types';
