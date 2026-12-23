/**
 * IconButton — PRIM-013-001
 *
 * Source:
 * - packages/support/resources/views/components/icon-button.blade.php
 * - packages/support/resources/css/components/icon-button.css
 *
 * Icon-only action with generous hit area (xs 28px .. xl 44px, md 36px default)
 * and CSS :has() negative-margin optical alignment ladder.
 * `label` is required for accessible naming per spec §10.
 */

import type { AriaAttributes, MouseEventHandler, ReactNode } from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';
import { LoadingIndicator } from './LoadingIndicator';

export type IconButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface IconButtonProps extends AriaAttributes {
  icon: IconName;
  /** Required accessible name (aria-label) */
  label: string;
  size?: IconButtonSize;
  iconSize?: FilamentIconSize;
  color?: FilamentColor;
  badge?: ReactNode;
  href?: string;
  target?: string;
  tag?: 'button' | 'a';
  type?: 'button' | 'submit' | 'reset';
  form?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingIndicator?: boolean;
  tooltip?: string;
  tabIndex?: number;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
}

export function IconButton({
  icon,
  label,
  size = 'md',
  iconSize = 'md',
  color = 'gray',
  badge,
  href,
  target,
  tag,
  type = 'button',
  form,
  disabled = false,
  loading = false,
  loadingIndicator = true,
  tooltip,
  tabIndex,
  onClick,
  className = '',
  ...ariaProps
}: IconButtonProps) {
  const isColored = color !== 'gray';
  const resolvedTag: 'button' | 'a' = tag ?? (href ? 'a' : 'button');

  const classes = [
    'fi-icon-btn',
    size !== 'md' ? `fi-size-${size}` : '',
    isColored ? 'fi-color' : '',
    disabled ? 'fi-disabled' : '',
    loading ? 'fi-loading' : '',
    tooltip ? 'fi-has-tooltip' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const style = getSemanticColorStyle(color, 'text');
  const accessibleLabel =
    typeof badge === 'string' || typeof badge === 'number'
      ? `${label}, ${badge}`
      : label;

  const content = (
    <>
      {loadingIndicator && <LoadingIndicator size={iconSize} />}
      <Icon name={icon} size={iconSize} />
      {badge !== undefined && badge !== null && (
        <span className="fi-icon-btn-badge-ctn" aria-hidden="true">{badge}</span>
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
        aria-label={accessibleLabel}
        title={tooltip ?? label}
        tabIndex={tabIndex}
        aria-busy={loading || undefined}
        aria-disabled={disabled || undefined}
        onClick={disabled ? (e) => e.preventDefault() : onClick}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      type={type}
      form={form}
      className={classes}
      style={style}
      {...ariaProps}
      aria-label={accessibleLabel}
      title={tooltip ?? label}
      tabIndex={tabIndex}
      aria-busy={loading || undefined}
      disabled={disabled}
      onClick={onClick}
    >
      {content}
    </button>
  );
}
