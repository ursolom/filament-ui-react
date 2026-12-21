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
 * - TODO-VERIFY: Exact Alpine arrow-key roving keyboard navigation model and
 *   close-on-item-click rules (UNVERIFIED — REQUIRES SOURCE INSPECTION per §8 & §13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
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

function isRtlDocument(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  return document.documentElement.getAttribute('dir') === 'rtl';
}

function computePosition(
  triggerRect: DOMRect,
  panelRect: DOMRect,
  placement: DropdownPlacement,
  offset: number,
  flip: boolean,
  shift: boolean,
  sizePadding: number
): CSSProperties {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rtl = isRtlDocument();

  // Resolve logical start/end for horizontal alignment
  const resolveHorizAlign = (align: 'start' | 'end' | 'center') => {
    if (align === 'center') {
      return triggerRect.left + triggerRect.width / 2 - panelRect.width / 2;
    }
    const isLeft = rtl ? align === 'end' : align === 'start';
    return isLeft ? triggerRect.left : triggerRect.right - panelRect.width;
  };

  let top = 0;
  let left = 0;

  const isTop = placement.startsWith('top');
  const isBottom = placement.startsWith('bottom');
  const isLeft = placement.startsWith('left');
  const isRight = placement.startsWith('right');

  const alignSuffix = placement.endsWith('-start')
    ? 'start'
    : placement.endsWith('-end')
      ? 'end'
      : 'center';

  if (isBottom || isTop) {
    let side: 'bottom' | 'top' = isBottom ? 'bottom' : 'top';
    top =
      side === 'bottom'
        ? triggerRect.bottom + offset
        : triggerRect.top - panelRect.height - offset;

    if (flip) {
      if (side === 'bottom' && top + panelRect.height > vh - sizePadding) {
        const flippedTop = triggerRect.top - panelRect.height - offset;
        if (flippedTop >= sizePadding) {
          top = flippedTop;
          side = 'top';
        }
      } else if (side === 'top' && top < sizePadding) {
        const flippedTop = triggerRect.bottom + offset;
        if (flippedTop + panelRect.height <= vh - sizePadding) {
          top = flippedTop;
          side = 'bottom';
        }
      }
    }

    left = resolveHorizAlign(alignSuffix);
    if (shift || left + panelRect.width > vw - sizePadding || left < sizePadding) {
      left = Math.max(
        sizePadding,
        Math.min(left, vw - panelRect.width - sizePadding)
      );
    }
  } else if (isLeft || isRight) {
    const startIsLeft = !rtl;
    let side: 'left' | 'right' = isLeft
      ? startIsLeft
        ? 'left'
        : 'right'
      : startIsLeft
        ? 'right'
        : 'left';

    left =
      side === 'right'
        ? triggerRect.right + offset
        : triggerRect.left - panelRect.width - offset;

    if (flip) {
      if (side === 'right' && left + panelRect.width > vw - sizePadding) {
        const flippedLeft = triggerRect.left - panelRect.width - offset;
        if (flippedLeft >= sizePadding) {
          left = flippedLeft;
          side = 'left';
        }
      } else if (side === 'left' && left < sizePadding) {
        const flippedLeft = triggerRect.right + offset;
        if (flippedLeft + panelRect.width <= vw - sizePadding) {
          left = flippedLeft;
          side = 'right';
        }
      }
    }

    top =
      alignSuffix === 'center'
        ? triggerRect.top + triggerRect.height / 2 - panelRect.height / 2
        : alignSuffix === 'start'
          ? triggerRect.top
          : triggerRect.bottom - panelRect.height;

    if (shift || top + panelRect.height > vh - sizePadding || top < sizePadding) {
      top = Math.max(
        sizePadding,
        Math.min(top, vh - panelRect.height - sizePadding)
      );
    }
  }

  return {
    position: 'fixed',
    top: `${Math.round(top)}px`,
    left: `${Math.round(left)}px`,
  };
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
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({
    position: 'fixed',
    visibility: 'hidden',
  });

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

  const updatePosition = useCallback(() => {
    const triggerEl = triggerRef.current;
    const panelEl = panelRef.current;
    if (!triggerEl || !panelEl) {
      return;
    }
    const triggerRect = triggerEl.getBoundingClientRect();
    const panelRect = panelEl.getBoundingClientRect();
    const computed = computePosition(
      triggerRect,
      panelRect,
      placement,
      offset,
      flip,
      shift,
      sizePadding
    );
    setPanelStyle({
      ...computed,
      visibility: 'visible',
      ...(maxHeight ? { maxHeight } : {}),
    });
  }, [placement, offset, flip, shift, sizePadding, maxHeight]);

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }
    updatePosition();
    const handleScrollOrResize = () => updatePosition();
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        panelRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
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
      style={panelStyle}
      className={panelClasses}
    >
      <DropdownContext.Provider
        value={{ menu, close: () => close(true) }}
      >
        {children}
      </DropdownContext.Provider>
    </div>
  ) : null;

  return (
    <div className={`fi-dropdown ${className}`.trim()}>
      <div
        ref={triggerRef}
        className="fi-dropdown-trigger"
        aria-haspopup={menu ? 'menu' : undefined}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setOpen(!isOpen)}
      >
        {trigger}
      </div>

      {panelNode &&
        (teleport && typeof document !== 'undefined'
          ? createPortal(panelNode, document.body)
          : panelNode)}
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
  const isColored = Boolean(color && color !== 'gray');
  const style = isColored ? getSemanticColorStyle(color, 'text') : undefined;

  return (
    <div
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
  return (
    <div className={`fi-dropdown-list ${className}`.trim()}>{children}</div>
  );
}

interface DropdownListItemBaseProps {
  /** Semantic color (default 'gray') */
  color?: FilamentColor;
  /** Optional Heroicon name or alias */
  icon?: IconName;
  /** Optional circular avatar/image URL (size-5) */
  image?: string;
  /** Optional trailing badge (scalar renders forced sm Badge) */
  badge?: ReactNode;
  /** Semantic color when badge is scalar */
  badgeColor?: FilamentColor;
  /** Selected highlight state */
  selected?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Swaps icon/image for LoadingIndicator (PRIM-021-001) */
  loading?: boolean;
  /** Close panel automatically on item activation (TODO-VERIFY exact Alpine rule) */
  closeOnClick?: boolean;
  /** Optional className */
  className?: string;
  /** Item label */
  children: ReactNode;
}

export type DropdownListItemProps =
  | (DropdownListItemBaseProps & {
      href: string;
      tag?: 'a';
    } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>)
  | (DropdownListItemBaseProps & {
      href?: undefined;
      tag?: 'button';
    } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>);

export function DropdownListItem({
  color = 'gray',
  icon,
  image,
  badge,
  badgeColor,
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
      <Badge color={badgeColor ?? (isColored ? color : 'gray')} size="sm">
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
        <Icon name={icon} size="md" />
      ) : null}
      <span className="fi-dropdown-list-item-label">{children}</span>
      {badgeNode}
    </>
  );

  if ('href' in rest && rest.href) {
    const {
      tag: _tag,
      onClick,
      ...anchorProps
    } = rest as {
      tag?: 'a';
    } & AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        role={menu ? 'menuitem' : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        className={classes}
        style={style}
        onClick={(e) => {
          if (disabled) {
            e.preventDefault();
            return;
          }
          onClick?.(e);
          if (closeOnClick) {
            close();
          }
        }}
        {...anchorProps}
      >
        {inner}
      </a>
    );
  }

  const {
    tag: _tag,
    type = 'button',
    onClick,
    ...buttonProps
  } = rest as {
    tag?: 'button';
  } & ButtonHTMLAttributes<HTMLButtonElement>;

  return (
    <button
      type={type}
      role={menu ? 'menuitem' : undefined}
      disabled={disabled}
      className={classes}
      style={style}
      onClick={(e) => {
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
}
