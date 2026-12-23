/**
 * FloatingPortal — shared top-layer popup host.
 *
 * Every popup (dropdown, select, date-time, color, builder picker,
 * rich-editor menu, chart tooltip) renders through ReactDOM.createPortal
 * into document.body at the --z-floating layer, positioned `fixed` from
 * the trigger rect. This keeps popups above cards/widgets/modals and
 * unclipped by any ancestor overflow or stacking context (the stat-card
 * over calendar bug). Position flips/shifts at viewport edges and tracks
 * scroll (capture) + resize + panel/anchor size changes.
 */

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';

export type FloatingPlacement =
  | 'bottom-start'
  | 'bottom-end'
  | 'bottom'
  | 'top-start'
  | 'top-end'
  | 'top'
  | 'left-start'
  | 'left-end'
  | 'left'
  | 'right-start'
  | 'right-end'
  | 'right';

export interface RectLike {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

/** True when the event target lives inside any floating portal layer. */
export function isInsideFloatingPortal(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    target.closest('[data-floating-portal]') !== null
  );
}

export function computeFloatingPosition(
  anchor: RectLike,
  panel: { width: number; height: number },
  placement: FloatingPlacement,
  offset: number,
  viewport: { width: number; height: number },
  rtl: boolean,
  padding = 8,
  options: { flip?: boolean; shift?: boolean } = {}
): { top: number; left: number; placement: FloatingPlacement } {
  const flip = options.flip ?? true;
  const shift = options.shift ?? true;
  const align = placement.endsWith('-start')
    ? 'start'
    : placement.endsWith('-end')
      ? 'end'
      : 'center';
  const side = placement.split('-')[0] as 'top' | 'bottom' | 'left' | 'right';
  let resolvedSide = side;

  const crossLeft = () => {
    if (align === 'center') return anchor.left + anchor.width / 2 - panel.width / 2;
    const leftAligned = rtl ? align === 'end' : align === 'start';
    return leftAligned ? anchor.left : anchor.right - panel.width;
  };
  const crossTop = () => {
    if (align === 'center') return anchor.top + anchor.height / 2 - panel.height / 2;
    return align === 'start' ? anchor.top : anchor.bottom - panel.height;
  };

  let top = 0;
  let left = 0;
  if (side === 'bottom' || side === 'top') {
    top = side === 'bottom' ? anchor.bottom + offset : anchor.top - panel.height - offset;
    // Flip when the preferred side overflows and the other side fits.
    if (flip && side === 'bottom' && top + panel.height > viewport.height - padding) {
      const flipped = anchor.top - panel.height - offset;
      if (flipped >= padding || flipped > top - panel.height) {
        if (flipped >= padding) {
          top = flipped;
          resolvedSide = 'top';
        }
      }
    } else if (flip && side === 'top' && top < padding) {
      const flipped = anchor.bottom + offset;
      if (flipped + panel.height <= viewport.height - padding) {
        top = flipped;
        resolvedSide = 'bottom';
      }
    }
    left = crossLeft();
  } else {
    const physical =
      side === 'left' ? (rtl ? 'right' : 'left') : rtl ? 'left' : 'right';
    left =
      physical === 'right'
        ? anchor.right + offset
        : anchor.left - panel.width - offset;
    if (flip && physical === 'right' && left + panel.width > viewport.width - padding) {
      const flipped = anchor.left - panel.width - offset;
      if (flipped >= padding) {
        left = flipped;
        resolvedSide = side === 'left' ? 'right' : 'left';
      }
    } else if (flip && physical === 'left' && left < padding) {
      const flipped = anchor.right + offset;
      if (flipped + panel.width <= viewport.width - padding) {
        left = flipped;
        resolvedSide = side === 'left' ? 'right' : 'left';
      }
    }
    top = crossTop();
  }

  // Shift inside the viewport on both axes.
  if (shift) {
    left = Math.max(padding, Math.min(left, viewport.width - panel.width - padding));
    top = Math.max(padding, Math.min(top, viewport.height - panel.height - padding));
  }

  const resolvedPlacement = (
    align === 'center' ? resolvedSide : `${resolvedSide}-${align}`
  ) as FloatingPlacement;
  return { top: Math.round(top), left: Math.round(left), placement: resolvedPlacement };
}

export interface FloatingPortalProps {
  /** Trigger element the panel is anchored to. */
  anchorRef: RefObject<HTMLElement | null>;
  placement?: FloatingPlacement;
  offset?: number;
  /** Flip to the opposite side on viewport overflow (default true) */
  flip?: boolean;
  /** Shift along both axes to stay in the viewport (default true) */
  shift?: boolean;
  /** Viewport edge clearance in px when flipping/shifting (default 8) */
  padding?: number;
  /** Panel width matches the anchor width (select dropdowns). */
  matchWidth?: boolean;
  /** Extra classes on the portal root (scope classes for nested CSS). */
  className?: string;
  id?: string;
  role?: string;
  ariaLabel?: string;
  ariaMultiselectable?: boolean;
  /** Point inside the anchor to anchor to (chart tooltips). */
  anchorPoint?: { x: number; y: number };
  style?: CSSProperties;
  children: ReactNode;
}

export function FloatingPortal({
  anchorRef,
  placement = 'bottom-start',
  offset = 8,
  flip = true,
  shift = true,
  padding = 8,
  matchWidth = false,
  className = '',
  id,
  role,
  ariaLabel,
  ariaMultiselectable,
  anchorPoint,
  style,
  children,
}: FloatingPortalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{
    top: number;
    left: number;
    width?: number;
    placement: FloatingPlacement;
  } | null>(null);

  const update = useCallback(() => {
    const anchorEl = anchorRef.current;
    const panelEl = panelRef.current;
    if (!anchorEl || !panelEl) return;
    const rect = anchorEl.getBoundingClientRect();
    const anchor: RectLike = anchorPoint
      ? {
          top: rect.top + anchorPoint.y,
          bottom: rect.top + anchorPoint.y,
          left: rect.left + anchorPoint.x,
          right: rect.left + anchorPoint.x,
          width: 0,
          height: 0,
        }
      : rect;
    // offsetWidth/Height, not getBoundingClientRect: the panel's
    // 75ms enter animation scales it (0.95 -> 1), and measuring the
    // transformed box positioned the settled panel a few px off
    // its trigger (user-menu offset report).
    const computed = computeFloatingPosition(
      anchor,
      {
        width: matchWidth ? rect.width : panelEl.offsetWidth,
        height: panelEl.offsetHeight,
      },
      placement,
      offset,
      { width: window.innerWidth, height: window.innerHeight },
      document.documentElement.getAttribute('dir') === 'rtl',
      padding,
      { flip, shift }
    );
    setPos((prev) => {
      const next = {
        top: computed.top,
        left: computed.left,
        width: matchWidth ? rect.width : undefined,
        placement: computed.placement,
      };
      return prev &&
        prev.top === next.top &&
        prev.left === next.left &&
        prev.width === next.width &&
        prev.placement === next.placement
        ? prev
        : next;
    });
  }, [anchorRef, anchorPoint, matchWidth, offset, placement, flip, shift, padding]);

  useLayoutEffect(() => {
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(update);
      if (panelRef.current) observer.observe(panelRef.current);
      if (anchorRef.current) observer.observe(anchorRef.current);
    }
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      observer?.disconnect();
    };
  }, [update, anchorRef]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={panelRef}
      id={id}
      role={role}
      aria-label={ariaLabel}
      aria-multiselectable={ariaMultiselectable}
      data-floating-portal=""
      data-placement={pos?.placement ?? placement}
      className={`fi-floating-portal ${className}`.trim()}
      style={{
        position: 'fixed',
        top: pos?.top ?? 0,
        left: pos?.left ?? 0,
        width: pos?.width,
        visibility: pos ? 'visible' : 'hidden',
        ...style,
      }}
    >
      {children}
    </div>,
    document.body
  );
}
