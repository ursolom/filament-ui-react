/**
 * Badge — PRIM-003-001
 *
 * Source:
 * - packages/support/resources/views/components/badge.blade.php
 * - packages/support/resources/css/components/badge.css
 *
 * Polymorphic label/link/button (span default, a when href, button when tag='button').
 * Supports color (default 'primary'), size (xs | sm | md), icon before/after,
 * loading state swap, wrap toggle, disabled state, tooltip (title), and delete button.
 */

import type { AriaAttributes, MouseEventHandler, ReactNode } from 'react';
import { XMarkIcon } from '@heroicons/react/16/solid';
import type { FilamentIconSize } from '../../tokens/icons';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';
import { LoadingIndicator } from './LoadingIndicator';

export type BadgeSize = 'xs' | 'sm' | 'md';

export interface BadgeProps extends AriaAttributes {
  color?: FilamentColor;
  size?: BadgeSize;
  tag?: 'span' | 'a' | 'button';
  icon?: IconName;
  iconPosition?: 'before' | 'after';
  iconSize?: FilamentIconSize;
  href?: string;
  target?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  wrap?: boolean;
  onDelete?: MouseEventHandler<HTMLButtonElement>;
  deleteLabel?: string;
  tooltip?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  children: ReactNode;
}

export function Badge({
  color = 'primary',
  size = 'md',
  tag,
  icon,
  iconPosition = 'before',
  iconSize = 'sm',
  href,
  target,
  type = 'button',
  disabled = false,
  loading = false,
  wrap = false,
  onDelete,
  deleteLabel = 'Remove',
  tooltip,
  onClick,
  className = '',
  children,
  ...ariaProps
}: BadgeProps) {
  const isColored = color !== 'gray';
  // The delete control is a real <button>; nesting it inside an <a>/<button>
  // badge is invalid HTML and breaks activation, so a deletable badge always
  // renders as a span (onClick still works via the span handler below).
  // badge.blade.php: tag is caller-chosen (default span) with the delete
  // button nested inside; a deletable badge therefore stays a span.
  const resolvedTag: 'span' | 'a' | 'button' = onDelete
    ? 'span'
    : (tag ?? (href ? 'a' : 'span'));
  const classes = [
    'fi-badge',
    isColored ? 'fi-color' : '',
    size === 'xs' || size === 'sm' ? `fi-size-${size}` : '',
    disabled ? 'fi-disabled' : '',
    loading ? 'fi-loading' : '',
    wrap ? 'fi-wrap' : '',
    tooltip ? 'fi-has-tooltip' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const style = getSemanticColorStyle(color, 'badge');
  const resolvedSpinnerSize: FilamentIconSize = size === 'xs' ? 'xs' : 'sm';
  const hasLeadingIndicator = Boolean(icon) && iconPosition === 'before';
  const hasTrailingIndicator = Boolean(icon) && iconPosition === 'after';

  const content = (
    <>
      {(hasLeadingIndicator || (!icon && loading)) && (
        <LoadingIndicator size={resolvedSpinnerSize} />
      )}
      {hasLeadingIndicator && <Icon name={icon} size={iconSize} />}
      <span className="fi-badge-label-ctn">
        <span key={typeof children === 'string' || typeof children === 'number' ? String(children) : undefined} className="fi-badge-label">{children}</span>
      </span>
      {hasTrailingIndicator && <Icon name={icon} size={iconSize} />}
      {hasTrailingIndicator && (
        <LoadingIndicator size={resolvedSpinnerSize} />
      )}
      {onDelete && (
        <button
          type="button"
          className="fi-badge-delete-btn"
          aria-label={deleteLabel}
          disabled={disabled}
          onClick={(event) => {
            event.stopPropagation();
            onDelete(event);
          }}
        >
          <XMarkIcon className="fi-badge-delete-btn-icon" aria-hidden="true" />
        </button>
      )}
    </>
  );

  if (resolvedTag === 'a') {
    return (
      <a
        href={disabled ? undefined : href}
        target={target}
        rel={target === '_blank' ? 'noopener noreferrer' : undefined}
        className={classes}
        style={style}
        {...ariaProps}
        title={tooltip}
        aria-busy={loading || undefined}
        aria-disabled={disabled || undefined}
        onClick={disabled ? (e) => e.preventDefault() : onClick}
      >
        {content}
      </a>
    );
  }

  if (resolvedTag === 'button') {
    return (
      <button
        type={type}
        className={classes}
        style={style}
        {...ariaProps}
        title={tooltip}
        aria-busy={loading || undefined}
        disabled={disabled}
        onClick={onClick}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      className={classes}
      style={style}
      {...ariaProps}
      title={tooltip}
      aria-busy={loading || undefined}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      onKeyDown={
        onClick && !disabled
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onClick(event as unknown as React.MouseEvent<HTMLElement>);
              }
            }
          : undefined
      }
    >
      {content}
    </span>
  );
}
