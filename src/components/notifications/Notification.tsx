/**
 * Notification (flash toast card) — NOTIF-002
 *
 * Pinned source:
 * - packages/notifications/src/Notification.php
 * - packages/notifications/src/Concerns/HasDuration.php
 * - packages/notifications/resources/css/notification.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Non-inline card: max-w-sm (384px) rounded-xl bg-white p-4 shadow-lg ring-1 gray-950/5;
 *   dark gray-900/white-10.
 * - Layout: flex gap-3, icon + main grid gap-3, text grid gap-1.
 * - Title: text-sm font-medium gray-950/white.
 * - Body/date: text-sm gray-500/dark gray-400, break-words text-pretty.
 * - Status tint: color-mix white 90% + color-400 (dark: gray-900 90%).
 * - Transition: duration-300; enter opacity-0 + 48px translate; leave opacity-0 scale-95.
 * - Inline variant strips card chrome for embedding in pages/modals.
 *
 * Cursor contract:
 * - Close button & actions use cursor-pointer with focus-visible ring-2 primary-600/500.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon) only. Tokens only.
 */

import type { ReactNode } from 'react';
import { Button } from '../primitives/Button';
import { getSemanticColorStyle, type FilamentColor } from '../primitives/colors';
import { Icon, type IconName } from '../primitives/Icon';
import { Link } from '../primitives/Link';
import {
  resolveStatusColor,
  resolveStatusIcon,
  type NotificationAction,
  type NotificationStatus,
} from './types';

export interface NotificationProps {
  /** Notification heading */
  title?: ReactNode;
  /** Notification body message */
  body?: ReactNode;
  /** Optional formatted date / timestamp */
  date?: ReactNode;
  /** Semantic status helper (success/warning/danger/info/gray) */
  status?: NotificationStatus;
  /** Icon override (Heroicon name) */
  icon?: IconName;
  /** Semantic icon/tint color override */
  iconColor?: FilamentColor;
  /** Strip card chrome for embedding inside modals or pages */
  inline?: boolean;
  /** Render close IconButton (default true for non-inline) */
  closeButton?: boolean;
  /** Dismiss callback */
  onClose?: () => void;
  /** Action buttons/links */
  actions?: readonly NotificationAction[];
  /** Extra trailing/footer slot */
  footer?: ReactNode;
  /** Pause/resume timer handlers */
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  /** Transition state class for enter/leave animations */
  transitionClassName?: string;
  /** Auto-dismiss duration; renders the Smooth-mode progress bar. */
  progressMs?: number | null;
  className?: string;
}

export function Notification({
  title,
  body,
  date,
  status,
  icon,
  iconColor,
  inline = false,
  closeButton = !inline,
  onClose,
  actions,
  footer,
  onMouseEnter,
  onMouseLeave,
  transitionClassName = '',
  progressMs,
  className = '',
}: NotificationProps) {
  const resolvedIcon = icon ?? resolveStatusIcon(status);
  const resolvedColor = iconColor ?? resolveStatusColor(status);
  const colorStyle =
    resolvedColor && resolvedColor !== 'gray'
      ? getSemanticColorStyle(resolvedColor, 'text')
      : undefined;

  const ariaRole = status === 'danger' || status === 'warning' ? 'alert' : 'status';

  return (
    <div
      role={inline ? undefined : ariaRole}
      aria-live={inline ? undefined : status === 'danger' ? 'assertive' : 'polite'}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={colorStyle}
      className={[
        'fi-no-notification',
        inline ? 'fi-inline' : '',
        colorStyle ? 'fi-color' : '',
        transitionClassName,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {resolvedIcon && (
        <div
          className={['fi-no-notification-icon', colorStyle ? 'fi-color' : '']
            .filter(Boolean)
            .join(' ')}
          style={colorStyle}
        >
          <Icon name={resolvedIcon} size="lg" />
        </div>
      )}

      <div className="fi-no-notification-main">
        <div className="fi-no-notification-text">
          {title && <h3 className="fi-no-notification-title">{title}</h3>}
          {date && <p className="fi-no-notification-date">{date}</p>}
          {body && <div className="fi-no-notification-body">{body}</div>}
        </div>

        {actions && actions.length > 0 && (
          <div className="fi-no-notification-actions">
            {actions.map((action) =>
              action.href ? (
                <Link
                  key={action.id}
                  href={action.href}
                  target={action.openUrlInNewTab ? '_blank' : undefined}
                  color={action.color ?? 'primary'}
                  size="sm"
                  onClick={() => {
                    action.onClick?.();
                    if (action.close !== false) onClose?.();
                  }}
                >
                  {action.label}
                </Link>
              ) : (
                <Button
                  key={action.id}
                  size="xs"
                  color={action.color ?? 'gray'}
                  outlined={action.outlined}
                  onClick={() => {
                    action.onClick?.();
                    if (action.close !== false) onClose?.();
                  }}
                >
                  {action.label}
                </Button>
              )
            )}
          </div>
        )}

        {footer}
      </div>

      {progressMs != null && progressMs > 0 && !inline && (
        <span
          aria-hidden="true"
          className="fi-no-notification-progress"
          style={{ animationDuration: `${progressMs}ms` }}
        />
      )}

      {closeButton && onClose && (
        <button
          type="button"
          className="fi-no-notification-close-btn"
          aria-label="Close notification"
          onClick={onClose}
        >
          <Icon name="o-x-mark" size="md" />
        </button>
      )}
    </div>
  );
}
