/**
 * Link — PRIM-020-001
 *
 * Source:
 * - packages/support/resources/views/components/link.blade.php
 * - packages/support/resources/css/components/link.css
 *
 * Inline action link (a default, button optional).
 * Underline appears only on hover/focus; focus uses currentColor outline.
 * Supports sizes xs-xl (text caps at sm), weights thin-black, icon, badge, loading, disabled.
 */

import type { AriaAttributes, MouseEventHandler, ReactNode } from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';
import { LoadingIndicator } from './LoadingIndicator';

export type LinkSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type LinkWeight =
  | 'thin'
  | 'extralight'
  | 'light'
  | 'normal'
  | 'medium'
  | 'semibold'
  | 'bold'
  | 'extrabold'
  | 'black';

// Spec (link.md §5): weights are fi-font-thin…black classes, not raw utilities.
const WEIGHT_CLASS_MAP: Record<LinkWeight, string> = {
  thin: 'fi-font-thin',
  extralight: 'fi-font-extralight',
  light: 'fi-font-light',
  normal: 'fi-font-normal',
  medium: 'fi-font-medium',
  semibold: 'fi-font-semibold',
  bold: 'fi-font-bold',
  extrabold: 'fi-font-extrabold',
  black: 'fi-font-black',
};

export interface LinkProps extends AriaAttributes {
  href?: string;
  target?: string;
  tag?: 'a' | 'button';
  type?: 'button' | 'submit' | 'reset';
  color?: FilamentColor;
  size?: LinkSize;
  weight?: LinkWeight;
  icon?: IconName;
  iconPosition?: 'before' | 'after';
  iconSize?: FilamentIconSize;
  badge?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
  labelSrOnly?: boolean;
  tooltip?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  children: ReactNode;
}

export function Link({
  href,
  target,
  tag,
  type = 'button',
  color = 'primary',
  size = 'md',
  weight,
  icon,
  iconPosition = 'before',
  iconSize,
  badge,
  disabled = false,
  loading = false,
  labelSrOnly = false,
  tooltip,
  onClick,
  className = '',
  children,
  ...ariaProps
}: LinkProps) {
  const isColored = color !== 'gray';
  const resolvedTag: 'a' | 'button' = tag ?? (href ? 'a' : 'button');
  const resolvedIconSize: FilamentIconSize =
    iconSize ?? (size === 'xs' || size === 'sm' ? 'sm' : 'md');

  const classes = [
    'fi-link',
    isColored ? 'fi-color' : '',
    size !== 'md' ? `fi-size-${size}` : '',
    weight ? WEIGHT_CLASS_MAP[weight] : '',
    disabled ? 'fi-disabled' : '',
    loading ? 'fi-loading' : '',
    tooltip ? 'fi-has-tooltip' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const style = getSemanticColorStyle(color, 'text');
  const hasLeading = Boolean(icon) && iconPosition === 'before';
  const hasTrailing = Boolean(icon) && iconPosition === 'after';

  const content = (
    <>
      {(hasLeading || (!icon && loading)) && (
        <LoadingIndicator size={resolvedIconSize} />
      )}
      {hasLeading && <Icon name={icon} size={resolvedIconSize} />}
      <span className={labelSrOnly ? 'sr-only' : 'fi-link-label'}>
        {children}
      </span>
      {hasTrailing && <Icon name={icon} size={resolvedIconSize} />}
      {hasTrailing && <LoadingIndicator size={resolvedIconSize} />}
      {badge !== undefined && badge !== null && (
        <span className="fi-link-badge-ctn">{badge}</span>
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
