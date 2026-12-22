/**
 * Notifications Shared Types & Constants — NOTIF-001
 *
 * Pinned source:
 * - packages/notifications/src/Notification.php
 * - packages/notifications/src/Concerns/HasDuration.php
 * - packages/notifications/src/Livewire/Notifications.php
 * - packages/notifications/src/Livewire/DatabaseNotifications.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Default duration = 6000ms (HasDuration::$duration = 6000).
 * - persistent() disables auto-dismiss.
 * - DB polling default = 30000ms ('30s').
 * - MAX_NOTIFICATION_NODES = 100.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Default panel alignment/verticalAlignment (using 'end' / 'start' INFERRED; verify HasNotifications defaults).
 */

import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';

export type NotificationStatus = 'success' | 'warning' | 'danger' | 'info' | 'gray';
export type NotificationAlignment = 'start' | 'center' | 'end';
export type NotificationVerticalAlignment = 'start' | 'center' | 'end';

export const DEFAULT_NOTIFICATION_DURATION = 6000;
export const DEFAULT_DB_POLLING_INTERVAL = 30000;
export const MAX_NOTIFICATION_NODES = 100;
export const NOTIFICATION_TRANSITION_MS = 300;

export interface NotificationAction {
  id: string;
  label: string;
  color?: FilamentColor;
  href?: string;
  openUrlInNewTab?: boolean;
  /** Button style variant */
  outlined?: boolean;
  /** Dismiss notification after action runs (default true for click actions) */
  close?: boolean;
  /** Client callback */
  onClick?: () => void;
}

export interface NotificationPayload {
  /** Stable id used for deduplication and removal */
  id: string;
  title?: string;
  body?: string;
  date?: string;
  status?: NotificationStatus;
  icon?: IconName;
  iconColor?: FilamentColor;
  /** Duration in milliseconds; null = persistent (no auto-dismiss) */
  duration?: number | null;
  /** When true, overrides duration and never auto-dismisses */
  persistent?: boolean;
  /** Render close button (default true for toast) */
  closeButton?: boolean;
  actions?: readonly NotificationAction[];
}

export interface DatabaseNotificationRecord {
  id: string;
  data: Omit<NotificationPayload, 'id' | 'duration' | 'persistent'> & { id?: string };
  readAt: string | null;
  createdAt: string;
}

export function resolveStatusIcon(status?: NotificationStatus): IconName | undefined {
  switch (status) {
    case 'success':
      return 'o-check-circle';
    case 'warning':
      return 'o-exclamation-triangle';
    case 'danger':
      return 'o-x-circle';
    case 'info':
      return 'o-information-circle';
    default:
      return undefined;
  }
}

export function resolveStatusColor(status?: NotificationStatus): FilamentColor | undefined {
  switch (status) {
    case 'success':
    case 'warning':
    case 'danger':
    case 'info':
      return status;
    default:
      return undefined;
  }
}

export function generateNotificationId(prefix = 'notif'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Formats ISO timestamps as relative or short localized dates for DatabaseNotifications.
 */
export function formatNotificationDate(iso: string): string {
  const timestamp = Date.parse(iso);
  if (Number.isNaN(timestamp)) return iso;
  const diffSec = Math.round((Date.now() - timestamp) / 1000);
  if (diffSec < 60 && diffSec >= -60) return 'Just now';
  const rtf = typeof Intl !== 'undefined' && typeof Intl.RelativeTimeFormat === 'function'
    ? new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
    : null;
  const absSec = Math.abs(diffSec);
  if (rtf) {
    if (absSec < 3600) return rtf.format(-Math.round(diffSec / 60), 'minute');
    if (absSec < 86400) return rtf.format(-Math.round(diffSec / 3600), 'hour');
    if (absSec < 604800) return rtf.format(-Math.round(diffSec / 86400), 'day');
    if (absSec < 2592000) return rtf.format(-Math.round(diffSec / 604800), 'week');
    if (absSec < 31536000) return rtf.format(-Math.round(diffSec / 2592000), 'month');
    return rtf.format(-Math.round(diffSec / 31536000), 'year');
  }
  return new Date(timestamp).toLocaleDateString();
}
