/**
 * Button — PRIM-005-001
 *
 * Source:
 * - packages/support/resources/views/components/button/index.blade.php
 * - packages/support/resources/css/components/button.css
 *
 * Polymorphic action button (button default, a when href, label for toggle-button).
 * - Keeps inline-grid grid-flow-col for baseline alignment parity.
 * - Loading indicator stays in the DOM (when loadingIndicator=true) and toggles via fi-loading.
 * - `processing` sets aria-busy/aria-disabled + wait cursor WITHOUT native disabled (retains focus).
 * - `labeledFrom` renders a paired IconButton sibling hidden at/above the breakpoint.
 */

import type { MouseEventHandler, ReactNode } from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { Badge } from './Badge';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';
import { IconButton, type IconButtonSize } from './IconButton';
import { LoadingIndicator } from './LoadingIndicator';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ButtonBreakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface ButtonProps {
  color?: FilamentColor;
  outlined?: boolean;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: 'before' | 'after';
  iconSize?: FilamentIconSize;
  badge?: ReactNode;
  badgeColor?: FilamentColor;
  href?: string;
  target?: string;
  tag?: 'button' | 'a' | 'label';
  type?: 'button' | 'submit' | 'reset';
  form?: string;
  htmlFor?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingIndicator?: boolean;
  processing?: boolean;
  pressed?: boolean;
  tooltip?: string;
  labeledFrom?: ButtonBreakpoint;
  labelSrOnly?: boolean;
  ariaLabel?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  className?: string;
  children?: ReactNode;
}

export function Button({
  color = 'primary',
  outlined = false,
  size = 'md',
  icon,
  iconPosition = 'before',
  iconSize,
  badge,
  badgeColor = 'primary',
  href,
  target,
  tag,
  type = 'button',
  form,
  htmlFor,
  disabled = false,
  loading = false,
  loadingIndicator = true,
  processing = false,
  pressed,
  tooltip,
  labeledFrom,
  labelSrOnly = false,
  ariaLabel,
  onClick,
  className = '',
  children,
}: ButtonProps) {
  const isColored = color !== 'gray';
  const resolvedTag: 'button' | 'a' | 'label' = tag ?? (href ? 'a' : 'button');
  const resolvedIconSize: FilamentIconSize =
    iconSize ?? (size === 'xs' ? 'sm' : size === 'sm' ? 'sm' : 'md');

  const classes = [
    'fi-btn',
    isColored ? 'fi-color' : '',
    outlined ? 'fi-outlined' : '',
    size !== 'md' ? `fi-size-${size}` : '',
    disabled ? 'fi-disabled' : '',
    loading ? 'fi-loading' : '',
    processing ? 'fi-processing' : '',
    tooltip ? 'fi-has-tooltip' : '',
    labeledFrom ? `fi-labeled-from-${labeledFrom}` : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const style = getSemanticColorStyle(
    color,
    outlined ? 'outlined-button' : 'button'
  );

  const hasLeadingIcon = Boolean(icon) && iconPosition === 'before';
  const hasTrailingIcon = Boolean(icon) && iconPosition === 'after';

  const badgeNode =
    badge !== undefined && badge !== null ? (
      <span className="fi-btn-badge-ctn">
        <Badge color={badgeColor} size="xs">
          {badge}
        </Badge>
      </span>
    ) : null;

  const content = (
    <>
      {loadingIndicator && (hasLeadingIcon || !icon) && (
        <LoadingIndicator size={resolvedIconSize} />
      )}
      {hasLeadingIcon && <Icon name={icon} size={resolvedIconSize} />}
      {children !== undefined && (
        <span className={labelSrOnly ? 'sr-only' : undefined}>{children}</span>
      )}
      {hasTrailingIcon && <Icon name={icon} size={resolvedIconSize} />}
      {loadingIndicator && hasTrailingIcon && (
        <LoadingIndicator size={resolvedIconSize} />
      )}
      {badgeNode}
    </>
  );

  const sharedAriaBusy = processing || loading || undefined;
  const sharedAriaDisabled = disabled || processing || undefined;

  const handleClick: MouseEventHandler<HTMLElement> = (event) => {
    if (disabled || processing) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  let buttonElement: ReactNode;

  if (resolvedTag === 'a') {
    buttonElement = (
      <a
        href={disabled ? undefined : href}
        target={target}
        rel={target === '_blank' ? 'noopener noreferrer' : undefined}
        className={classes}
        style={style}
        title={tooltip}
        aria-label={ariaLabel}
        aria-busy={sharedAriaBusy}
        aria-disabled={sharedAriaDisabled}
        aria-pressed={pressed}
        onClick={handleClick}
      >
        {content}
      </a>
    );
  } else if (resolvedTag === 'label') {
    buttonElement = (
      <label
        htmlFor={htmlFor}
        className={classes}
        style={style}
        title={tooltip}
        aria-label={ariaLabel}
        aria-busy={sharedAriaBusy}
        aria-disabled={sharedAriaDisabled}
        aria-pressed={pressed}
        onClick={handleClick}
      >
        {content}
      </label>
    );
  } else {
    buttonElement = (
      <button
        type={type}
        form={form}
        className={classes}
        style={style}
        title={tooltip}
        aria-label={ariaLabel}
        aria-busy={sharedAriaBusy}
        aria-disabled={sharedAriaDisabled}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={handleClick}
      >
        {content}
      </button>
    );
  }

  if (labeledFrom && icon) {
    const fallbackLabel =
      ariaLabel ?? (typeof children === 'string' ? children : 'Action');
    return (
      <>
        <IconButton
          icon={icon}
          label={fallbackLabel}
          color={color}
          size={size as IconButtonSize}
          iconSize={resolvedIconSize}
          badge={
            badge !== undefined && badge !== null ? (
              <Badge color={badgeColor} size="xs">
                {badge}
              </Badge>
            ) : undefined
          }
          href={href}
          target={target}
          disabled={disabled}
          loading={loading}
          tooltip={tooltip ?? fallbackLabel}
          onClick={handleClick}
        />
        {buttonElement}
      </>
    );
  }

  return <>{buttonElement}</>;
}
