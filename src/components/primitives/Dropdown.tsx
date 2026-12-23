/**
 * Dropdown, DropdownHeader, DropdownList & DropdownListItem — PRIM-009-001
 *
 * Source:
 * - packages/support/resources/views/components/dropdown/index.blade.php
 * - packages/support/resources/views/components/dropdown/header.blade.php
 * - packages/support/resources/views/components/dropdown/list/index.blade.php
 * - packages/support/resources/views/components/dropdown/list/item.blade.php
 * - packages/support/resources/css/components/dropdown/{index,header,list/index,list/item}.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Panel: z-20, w-screen max-w-[14rem]! (224px default), rounded-lg, bg-white/gray-900,
 *   shadow-lg, ring-1 ring-gray-950/5 dark:ring-white/10, 75ms transition;
 *   non-list divider divide-y divide-gray-100 dark:divide-white/5.
 * - Positioning defaults: offset=8, flip=true, shift=false, sizePadding=16.
 * - Header: flex gap-2 p-3 text-sm font-medium, truncated label, colored via --text/--color-500.
 * - List: grid gap-px p-1.
 * - Item: rounded-md p-2 text-sm whitespace-nowrap 75ms, image size-5 rounded-full,
 *   forced sm badge metrics, loading swaps icon/image for LoadingIndicator (PRIM-021-001).
 *
 * INFERRED — NOT EXPLICITLY DEFINED IN SOURCE:
 * - Close on Escape and outside pointerdown, returning focus to trigger.
 * - Verified (pinned 5a081a5 support dropdown.js): menu ArrowDown/
 *   ArrowUp rove between items wrapping, ArrowRight opens submenu,
 *   ArrowLeft returns to trigger, trigger ArrowUp opens focusing
 *   last item / ArrowDown first.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import {
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type FormEventHandler,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { FloatingPortal, isInsideFloatingPortal, type FloatingPlacement } from './FloatingPortal';
import { Badge } from './Badge';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';
import { LoadingIndicator } from './LoadingIndicator';

export type DropdownPlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';

export type DropdownWidth =
  | '3xs'
  | '2xs'
  | 'xs'
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | '2xl'
  | '3xl'
  | '4xl'
  | '5xl'
  | '6xl'
  | '7xl'
  | 'none'
  | 'container';

interface DropdownContextValue {
  menu: boolean;
  /** True inside an open Dropdown panel (role=menu ancestor exists). */
  inPanel?: boolean;
  close: () => void;
}

const DropdownContext = createContext<DropdownContextValue>({
  menu: true,
  close: () => {},
});

export interface DropdownProps {
  /** Trigger element(s) anchored by the panel */
  trigger: ReactNode;
  /** Floating placement relative to trigger (default 'bottom-start') */
  placement?: DropdownPlacement;
  /** Gap between trigger and panel in pixels (default 8) */
  offset?: number;
  /** Flip to opposite side when overflowing viewport (default true) */
  flip?: boolean;
  /** Shift along cross axis to stay inside viewport (default false) */
  shift?: boolean;
  /** Viewport edge clearance in pixels when flipping/shifting (default 16) */
  sizePadding?: number;
  /** Width token overriding default 14rem max-width */
  width?: DropdownWidth;
  /** Optional inline max-height enabling scrollable overflow-y-auto */
  maxHeight?: string;
  /** Menu ARIA semantics (role="menu" / menuitem); default true */
  menu?: boolean;
  /** Render panel via portal to document.body (default true) */
  teleport?: boolean;
  /** Controlled open state */
  open?: boolean;
  /** Open state callback */
  onOpenChange?: (open: boolean) => void;
  /** Optional className on .fi-dropdown wrapper */
  className?: string;
  /** Panel contents */
  children: ReactNode;
}

export function Dropdown({
  trigger,
  placement = 'bottom-start',
  offset = 8,
  flip = true,
  shift = false,
  sizePadding = 16,
  width,
  maxHeight,
  menu = true,
  teleport = true,
  open: controlledOpen,
  onOpenChange,
  className = '',
  children,
}: DropdownProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const panelId = useId();
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  const restoreTriggerFocus = useCallback(() => {
    const focusable = triggerRef.current?.querySelector<HTMLElement>(
      'button, a[href], [tabindex]:not([tabindex="-1"])'
    );
    focusable?.focus();
  }, []);

  const close = useCallback(
    (restoreFocus = true) => {
      setOpen(false);
      if (restoreFocus) {
        requestAnimationFrame(() => restoreTriggerFocus());
      }
    },
    [setOpen, restoreTriggerFocus]
  );


  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target) ||
        isInsideFloatingPortal(target)
      ) {
        return;
      }
      // INFERRED — close on outside pointerdown (verify against Alpine JS)
      close(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        // INFERRED — close on Escape and return focus to trigger
        close(true);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, close]);

  // Menu keyboard model (APG): arrows/Home/End move between enabled
  // items, wrapping at the ends (verified vs pinned dropdown.js).
  const focusMenuItem = useCallback((which: 'first' | 'last') => {
    requestAnimationFrame(() => {
      const items = panelRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"]):not([disabled])'
      );
      if (!items || items.length === 0) return;
      (which === 'first' ? items[0] : items[items.length - 1]).focus();
    });
  }, []);

  const handlePanelKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!menu) return;
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const items = Array.from(
      panelRef.current?.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([aria-disabled="true"]):not([disabled])'
      ) ?? []
    );
    if (items.length === 0) return;
    event.preventDefault();
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number;
    if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;
    else if (event.key === 'ArrowDown')
      nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
    else
      nextIndex =
        currentIndex < 0
          ? items.length - 1
          : (currentIndex - 1 + items.length) % items.length;
    items[nextIndex].focus();
  };

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!menu || isOpen) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      focusMenuItem(event.key === 'ArrowDown' ? 'first' : 'last');
    }
  };

  const panelClasses = [
    'fi-dropdown-panel',
    width ? `fi-width-${width}` : '',
    maxHeight ? 'fi-scrollable' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const panelNode = isOpen ? (
    <div
      ref={panelRef}
      id={panelId}
      role={menu ? 'menu' : undefined}
      onKeyDown={handlePanelKeyDown}
      style={maxHeight ? { maxHeight } : undefined}
      className={panelClasses}
    >
      <DropdownContext.Provider
        value={{ menu, inPanel: true, close: () => close(true) }}
      >
        {children}
      </DropdownContext.Provider>
    </div>
  ) : null;

  // aria-haspopup/expanded/controls belong on the focusable trigger
  // element itself; on the wrapper div they are invisible to AT.
  const triggerNode = isValidElement(trigger)
    ? cloneElement(trigger as ReactElement<Record<string, unknown>>, {
        'aria-haspopup': menu ? 'menu' : undefined,
        'aria-expanded': isOpen,
        'aria-controls': isOpen ? panelId : undefined,
      })
    : trigger;

  return (
    <div className={`fi-dropdown ${className}`.trim()}>
      <div
        ref={triggerRef}
        className="fi-dropdown-trigger"
        onClick={() => setOpen(!isOpen)}
        onKeyDown={handleTriggerKeyDown}
      >
        {triggerNode}
      </div>

      {panelNode &&
        (teleport ? (
          <FloatingPortal
            anchorRef={triggerRef}
            placement={placement as FloatingPlacement}
            offset={offset}
            flip={flip}
            shift={shift}
            padding={sizePadding}
          >
            {panelNode}
          </FloatingPortal>
        ) : (
          panelNode
        ))}
    </div>
  );
}

export interface DropdownHeaderProps {
  /** Semantic color tint */
  color?: FilamentColor;
  /** Optional Heroicon name or alias */
  icon?: IconName;
  /** Optional className */
  className?: string;
  /** Header text */
  children: ReactNode;
}

export function DropdownHeader({
  color,
  icon,
  className = '',
  children,
}: DropdownHeaderProps) {
  const { menu } = useContext(DropdownContext);
  const isColored = Boolean(color && color !== 'gray');
  const style = isColored ? getSemanticColorStyle(color, 'text') : undefined;

  return (
    <div
      role={menu ? 'presentation' : undefined}
      className={`fi-dropdown-header ${isColored ? 'fi-color' : ''} ${className}`.trim()}
      style={style}
    >
      {icon && <Icon name={icon} size="md" />}
      <span className="fi-dropdown-header-label">{children}</span>
    </div>
  );
}

export interface DropdownListProps {
  /** Optional className */
  className?: string;
  /** DropdownListItem children */
  children: ReactNode;
}

export function DropdownList({
  className = '',
  children,
}: DropdownListProps) {
  const { menu, inPanel } = useContext(DropdownContext);
  return (
    <div
      // Standalone list is its own menu; inside a panel the panel is.
      role={menu ? (inPanel ? 'presentation' : 'menu') : undefined}
      className={`fi-dropdown-list ${className}`.trim()}
    >
      {children}
    </div>
  );
}

interface DropdownListItemBaseProps {
  /** Semantic color (default 'gray') */
  color?: FilamentColor;
  /** Optional Heroicon name or alias */
  icon?: IconName;
  /** Semantic icon color (upstream $iconColor, defaults to $color) */
  iconColor?: FilamentColor;
  /** Optional circular avatar/image URL (size-5) */
  image?: string;
  /** Optional trailing badge (scalar renders forced sm Badge) */
  badge?: ReactNode;
  /** Semantic color when badge is scalar (upstream default 'primary') */
  badgeColor?: FilamentColor;
  /** Badge tooltip (upstream $badgeTooltip, rendered as title) */
  badgeTooltip?: string;
  /** Item tooltip (upstream $tooltip, rendered as title) */
  tooltip?: string;
  /** Global key bindings that click the item (upstream $keyBindings,
   *  Mousetrap syntax e.g. 'mod+k', 'ctrl+shift+p') */
  keyBindings?: string[];
  /** Selected highlight state */
  selected?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Swaps icon/image for LoadingIndicator (PRIM-021-001) */
  loading?: boolean;
  /** Close panel automatically on item activation (host-controlled; upstream item click handling is Alpine/Livewire-owned) */
  closeOnClick?: boolean;
  /** Optional className */
  className?: string;
  /** Item label */
  children: ReactNode;
}

export type DropdownListItemProps =
  | (DropdownListItemBaseProps & {
      href?: string;
      tag: 'a';
    } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>)
  | (DropdownListItemBaseProps & {
      href: string;
      tag?: 'a';
    } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>)
  | (DropdownListItemBaseProps & {
      href?: undefined;
      tag?: 'button';
    } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>)
  | (DropdownListItemBaseProps & {
      /** Upstream tag='form': a <form> wrapping a submit button;
       *  action/method/class go on the form, the rest on the button. */
      tag: 'form';
      action?: string;
      method?: string;
      onSubmit?: FormEventHandler<HTMLFormElement>;
    } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'>)
  | (DropdownListItemBaseProps & {
      /** Non-interactive item (upstream any other $tag, e.g. 'div') */
      tag: 'div' | 'span' | 'li';
    } & Omit<HTMLAttributes<HTMLElement>, 'children' | 'color'>);

export function DropdownListItem({
  color = 'gray',
  icon,
  iconColor,
  image,
  badge,
  badgeColor,
  badgeTooltip,
  tooltip,
  keyBindings,
  selected = false,
  disabled = false,
  loading = false,
  closeOnClick = true,
  className = '',
  children,
  ...rest
}: DropdownListItemProps) {
  const { menu, close } = useContext(DropdownContext);
  const isColored = color !== 'gray';
  const style = isColored ? getSemanticColorStyle(color, 'text') : undefined;
  const resolvedIconColor = iconColor ?? color;
  const elementRef = useRef<HTMLElement | null>(null);

  // Upstream $keyBindings: Mousetrap global binding clicks the item.
  useEffect(() => {
    if (!keyBindings?.length || disabled || loading) return;
    const bindings = keyBindings.map((binding) => {
      const parts = binding.toLowerCase().split('+').map((part) => part.trim());
      return {
        key: parts[parts.length - 1],
        mod: parts.some((part) => ['mod', 'command', 'cmd'].includes(part)),
        ctrl: parts.some((part) => ['ctrl', 'control'].includes(part)),
        alt: parts.some((part) => ['alt', 'option'].includes(part)),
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
        const hasModifier = binding.mod || binding.ctrl || binding.alt || binding.shift;
        const matches =
          event.key.toLowerCase() === binding.key &&
          (!binding.mod || event.metaKey || event.ctrlKey) &&
          (!binding.ctrl || event.ctrlKey) &&
          event.altKey === binding.alt &&
          event.shiftKey === binding.shift &&
          (hasModifier || (!event.metaKey && !event.ctrlKey && !typing));
        if (matches) {
          event.preventDefault();
          elementRef.current?.click();
          return;
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [keyBindings, disabled, loading]);

  const classes = [
    'fi-dropdown-list-item',
    isColored ? 'fi-color' : '',
    selected ? 'fi-selected' : '',
    disabled ? 'fi-disabled' : '',
    loading ? 'fi-loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const badgeNode =
    badge === null || badge === undefined || badge === false ? null : typeof badge ===
        'string' || typeof badge === 'number' ? (
      <Badge color={badgeColor ?? 'primary'} size="sm" tooltip={badgeTooltip}>
        {badge}
      </Badge>
    ) : (
      badge
    );

  const inner = (
    <>
      {loading && <LoadingIndicator size="md" />}
      {image ? (
        <img
          src={image}
          alt=""
          aria-hidden="true"
          className="fi-dropdown-list-item-image"
        />
      ) : icon ? (
        <span
          className={resolvedIconColor !== 'gray' ? 'fi-color' : undefined}
          style={
            resolvedIconColor !== 'gray'
              ? getSemanticColorStyle(resolvedIconColor, 'text')
              : undefined
          }
        >
          <Icon name={icon} size="md" />
        </span>
      ) : null}
      <span className="fi-dropdown-list-item-label">{children}</span>
      {badgeNode}
    </>
  );

  const tag =
    (rest as { tag?: string }).tag ??
    ('href' in rest && rest.href ? 'a' : 'button');

  if (tag === 'a') {
    const {
      tag: _tag,
      onClick,
      ...anchorProps
    } = rest as {
      tag?: 'a';
    } & AnchorHTMLAttributes<HTMLAnchorElement>;
    const { href: itemHref, ...restAnchorProps } = anchorProps;
    return (
      <a
        ref={(node) => {
          elementRef.current = node;
        }}
        role={menu ? 'menuitem' : undefined}
        aria-disabled={disabled || undefined}
        aria-busy={loading || undefined}
        aria-keyshortcuts={keyBindings?.join(' ') || undefined}
        title={tooltip}
        tabIndex={disabled ? -1 : undefined}
        className={classes}
        style={style}
        onClick={(e) => {
          if (disabled || loading) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
          if (closeOnClick) {
            close();
          }
        }}
        {...restAnchorProps}
        href={disabled ? undefined : itemHref}
      >
        {inner}
      </a>
    );
  }

  if (tag === 'div' || tag === 'span' || tag === 'li') {
    const { tag: _tag, ...elementProps } = rest as {
      tag: 'div' | 'span' | 'li';
    } & HTMLAttributes<HTMLElement>;
    const Element = tag;
    return (
      <Element
        ref={(node: HTMLElement | null) => {
          elementRef.current = node;
        }}
        role={menu ? 'menuitem' : undefined}
        aria-disabled={disabled || undefined}
        aria-busy={loading || undefined}
        title={tooltip}
        className={classes}
        style={style}
        {...elementProps}
      >
        {inner}
      </Element>
    );
  }

  const {
    tag: _tag,
    type = tag === 'form' ? 'submit' : 'button',
    onClick,
    action,
    method,
    onSubmit,
    ...buttonProps
  } = rest as {
    tag?: 'button' | 'form';
    action?: string;
    method?: string;
    onSubmit?: FormEventHandler<HTMLFormElement>;
  } & ButtonHTMLAttributes<HTMLButtonElement>;

  const button = (
    <button
      ref={(node) => {
        elementRef.current = node;
      }}
      type={type}
      role={menu ? 'menuitem' : undefined}
      aria-busy={loading || undefined}
      aria-keyshortcuts={keyBindings?.join(' ') || undefined}
      title={tooltip}
      disabled={disabled}
      className={classes}
      style={style}
      onClick={(e) => {
        if (loading) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
        if (closeOnClick) {
          close();
        }
      }}
      {...buttonProps}
    >
      {inner}
    </button>
  );

  if (tag === 'form') {
    return (
      <form action={action} method={method} onSubmit={onSubmit}>
        {button}
      </form>
    );
  }

  return button;
}
