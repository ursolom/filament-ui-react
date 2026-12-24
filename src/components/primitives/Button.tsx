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

import {
  useEffect,
  useRef,
  type AriaAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import { Badge } from './Badge';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';
import { IconButton, type IconButtonSize } from './IconButton';
import { LoadingIndicator } from './LoadingIndicator';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ButtonBreakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface ButtonProps extends AriaAttributes {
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
  /**
   * Keyboard shortcuts that activate the button (spec §8/§10), e.g.
   * ['mod+s'] or ['ctrl+shift+p']. 'mod'/'command' = Cmd on macOS,
   * Ctrl elsewhere. Ignored while typing in a form field unless a
   * modifier is held. Syntax is Mousetrap's (badge/button blade:
   * x-mousetrap.global with '+' mapped to '-'), e.g. 'mod+s'.
   */
  keyBindings?: string[];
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
  keyBindings,
  labeledFrom,
  labelSrOnly = false,
  ariaLabel,
  onClick,
  className = '',
  children,
  ...ariaProps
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

  const elementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!keyBindings || keyBindings.length === 0 || disabled || processing) {
      return;
    }
    const bindings = keyBindings.map((binding) => {
      const parts = binding.toLowerCase().split('+').map((part) => part.trim());
      return {
        key: parts[parts.length - 1],
        mod: parts.includes('mod') || parts.includes('command') || parts.includes('cmd'),
        ctrl: parts.includes('ctrl') || parts.includes('control'),
        alt: parts.includes('alt') || parts.includes('option'),
        shift: parts.includes('shift'),
      };
    });
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      for (const binding of bindings) {
        const isMac =
          typeof navigator !== 'undefined' &&
          /mac|iphone|ipad/i.test(navigator.platform ?? navigator.userAgent);
        const matches =
          event.key.toLowerCase() === binding.key &&
          event.metaKey === (binding.mod && isMac) &&
          event.ctrlKey === (binding.ctrl || (binding.mod && !isMac)) &&
          event.altKey === binding.alt &&
          event.shiftKey === binding.shift &&
          // A bare key must not fire while typing in a field.
          (binding.mod || binding.ctrl || binding.alt || binding.shift
            ? true
            : !typing);
        if (matches) {
          event.preventDefault();
          elementRef.current?.click();
          return;
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [keyBindings, disabled, processing]);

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
        ref={(node) => {
          elementRef.current = node;
        }}
        {...ariaProps}
        aria-keyshortcuts={keyBindings?.join(' ') || undefined}
        href={disabled ? undefined : href}
        target={target}
        rel={target === '_blank' ? 'noopener noreferrer' : undefined}
        className={classes}
        data-color={color}
        style={style}
        title={tooltip}
        aria-label={ariaLabel ?? ariaProps['aria-label']}
        aria-busy={sharedAriaBusy}
        aria-disabled={sharedAriaDisabled}
        onClick={handleClick}
      >
        {content}
      </a>
    );
  } else if (resolvedTag === 'label') {
    buttonElement = (
      <label
        ref={(node) => {
          elementRef.current = node;
        }}
        {...ariaProps}
        aria-keyshortcuts={keyBindings?.join(' ') || undefined}
        htmlFor={htmlFor}
        className={classes}
        data-color={color}
        style={style}
        title={tooltip}
        aria-label={ariaLabel ?? ariaProps['aria-label']}
        aria-busy={sharedAriaBusy}
        aria-disabled={sharedAriaDisabled}
        onClick={handleClick}
      >
        {content}
      </label>
    );
  } else {
    buttonElement = (
      <button
        ref={(node) => {
          elementRef.current = node;
        }}
        {...ariaProps}
        aria-keyshortcuts={keyBindings?.join(' ') || undefined}
        type={type}
        form={form}
        className={classes}
        data-color={color}
        style={style}
        title={tooltip}
        aria-label={ariaLabel ?? ariaProps['aria-label']}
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
