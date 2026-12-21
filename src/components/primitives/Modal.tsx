/**
 * Modal, ModalHeading & ModalDescription — PRIM-024-001
 *
 * Source (pinned 5a081a5):
 * - packages/support/resources/views/components/modal/index.blade.php
 * - packages/support/resources/css/components/modal.css
 * - packages/support/resources/js/components/modal.js
 * - packages/support/src/View/Components/ModalComponent.php (defaults:
 *   closeButton / closeByClickingAway / closeByEscaping / autofocus = true)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Root carries role/aria-modal/labelledby/describedby; overlay has NO click
 *   handler or cursor — close is `click.self` on the window container, which
 *   gets `fi-clickable` (cursor-pointer) when closeByClickingAway.
 * - Close IconButton (gray, icon-size lg, button size md) lives INSIDE the
 *   header, so it only renders with a heading/custom header; it is
 *   tabindex=-1 while Escape also closes (keeps it out of autofocus), and
 *   stays tabbable (window autofocused instead) when Escape does not close.
 * - Header renders only for heading/custom header; eyebrow only with heading.
 * - footerActionsAlignment defaults to 'start' (NOT the header alignment);
 *   the actions layer passes 'center' for confirmations.
 * - No-content spacing: footer mt-6; header pb-6 when no content and no
 *   footer (both only when the footer is not sticky).
 * - Slide-over: header gap-x-3 pt-5, icon tile -my-2 -ms-2, content flex-1,
 *   footer mt-auto, translate-only 300ms transition (no opacity), close
 *   button end-6 top-5. Width 'screen': fixed inset-0 window, no transition.
 * - Scroll lock on <html> with scrollbar-width padding compensation
 *   (modal.js acquireScrollLock), reference-counted across stacked modals.
 * - Focus: trap activates after double rAF; autofocus moves to [autofocus],
 *   else first tabbable; restore to previously focused element on close
 *   (next tick, preventScroll). Text-selection close prevention: mousedown
 *   inside window + mouseup outside after >=75ms suppresses the click.
 * - Stacked: only the top overlay is visible (lower fades opacity-0), top
 *   overlay/container z-50, Escape only closes the topmost.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';
import { IconButton } from './IconButton';

export type ModalWidth =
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
  | 'full'
  | 'min'
  | 'max'
  | 'fit'
  | 'prose'
  | 'container'
  | 'screen-sm'
  | 'screen-md'
  | 'screen-lg'
  | 'screen-xl'
  | 'screen-2xl'
  | 'screen';

/** Alignment enum (support/Enums/Alignment.php). Header uses start/center. */
export type ModalAlignment =
  | 'start'
  | 'left'
  | 'center'
  | 'end'
  | 'right'
  | 'justify';
export type ModalFooterAlignment = ModalAlignment | 'between';

// ---------------------------------------------------------------------------
// Modal stack (stacked overlay/z-index/Escape) + scroll lock (modal.js)
// ---------------------------------------------------------------------------
let modalStack: string[] = [];
const stackListeners = new Set<() => void>();
let scrollLockCount = 0;
let restoreScroll: (() => void) | null = null;

function notifyStack() {
  stackListeners.forEach((listener) => listener());
}

function pushModal(id: string) {
  if (!modalStack.includes(id)) {
    modalStack = [...modalStack, id];
    notifyStack();
  }
}

function removeModal(id: string) {
  if (modalStack.includes(id)) {
    modalStack = modalStack.filter((entry) => entry !== id);
    notifyStack();
  }
}

/** Verbatim port of modal.js acquireScrollLock/releaseScrollLock. */
function acquireScrollLock() {
  if (typeof document === 'undefined') return;
  if (scrollLockCount === 0) {
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const paddingRight = root.style.paddingRight;
    const scrollbarWidth = window.innerWidth - root.clientWidth;
    const scrollbarGutter = window.getComputedStyle(root).scrollbarGutter;

    root.style.overflow = 'hidden';

    // A reserved scrollbar gutter already compensates for the scrollbar.
    if (scrollbarGutter && scrollbarGutter !== 'auto') {
      restoreScroll = () => {
        root.style.overflow = overflow;
      };
    } else {
      root.style.paddingRight = `${scrollbarWidth}px`;
      restoreScroll = () => {
        root.style.overflow = overflow;
        root.style.paddingRight = paddingRight;
      };
    }
  }
  scrollLockCount += 1;
}

function releaseScrollLock() {
  if (scrollLockCount === 0) return;
  scrollLockCount -= 1;
  if (scrollLockCount === 0) {
    restoreScroll?.();
    restoreScroll = null;
  }
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[contenteditable]:not([contenteditable="false"])',
    '[tabindex]',
  ].join(', ');
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) =>
      // tabindex=-1 (e.g. the close button while Escape closes) is
      // programmatically focusable only — never a trap/autofocus target.
      el.tabIndex >= 0 &&
      !el.hasAttribute('disabled') &&
      el.getClientRects().length > 0
  );
}

export interface ModalHeadingProps {
  /** Heading level (default 'h2') */
  level?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  id?: string;
  className?: string;
  children: ReactNode;
}

export function ModalHeading({
  level = 'h2',
  id,
  className = '',
  children,
}: ModalHeadingProps) {
  const Tag = level as ElementType;
  return (
    <Tag id={id} className={`fi-modal-heading ${className}`.trim()}>
      {children}
    </Tag>
  );
}

export interface ModalDescriptionProps {
  id?: string;
  className?: string;
  children: ReactNode;
}

export function ModalDescription({
  id,
  className = '',
  children,
}: ModalDescriptionProps) {
  return (
    <p id={id} className={`fi-modal-description ${className}`.trim()}>
      {children}
    </p>
  );
}

export interface ModalProps {
  /** Controlled open state */
  open: boolean;
  /** Called when modal requests close (close button, overlay click, Escape) */
  onClose: () => void;
  /** Width enum case (default 'sm' = 384px) */
  width?: ModalWidth;
  /** Edge slide-over mode */
  slideOver?: boolean;
  /** Slide-over edge (default 'end', RTL mirrored) */
  slideOverPosition?: 'start' | 'end';
  /** Header alignment (default 'start') */
  alignment?: ModalAlignment;
  /** Heading content (header only renders with heading or custom header) */
  heading?: ReactNode;
  /** Description content (rendered under the heading) */
  description?: ReactNode;
  /** Eyebrow label above heading (only rendered with a heading) */
  eyebrow?: ReactNode;
  /** Custom header slot, replaces icon/eyebrow/heading/description */
  header?: ReactNode;
  /** Optional header icon (Heroicon name or alias) */
  icon?: IconName;
  /** Semantic icon badge color (default 'primary') */
  iconColor?: FilamentColor;
  /** Footer actions, wrapped in .fi-modal-footer-actions */
  footer?: ReactNode;
  /** Custom footer slot, rendered unwrapped (wins over `footer`, as in source) */
  footerSlot?: ReactNode;
  /** Footer actions alignment (default 'start', independent of `alignment`) */
  footerActionsAlignment?: ModalFooterAlignment;
  /** Sticky header with bottom border */
  stickyHeader?: boolean;
  /** Sticky footer with top border */
  stickyFooter?: boolean;
  /** Render close IconButton (default true; needs heading/header) */
  closeButton?: boolean;
  /** Close when clicking the backdrop container (default true) */
  closeByClickingAway?: boolean;
  /** Close when pressing Escape (default true) */
  closeByEscaping?: boolean;
  /**
   * Initial focus (default true): [autofocus] element, else first tabbable.
   * 'window' focuses the window itself (database-notifications slide-over).
   * false = Alpine x-trap.noautofocus (focus is not moved on open).
   */
  autofocus?: boolean | 'window';
  /** Uses role="alertdialog" instead of "dialog" */
  alert?: boolean;
  /** Allows pointer events through; disables overlay, scroll lock, trap */
  clickThrough?: boolean;
  /** Restore focus to previously focused element on close (default true) */
  restoresFocus?: boolean;
  /** Optional id for the modal root (heading id becomes `${id}.heading`) */
  id?: string;
  /** Explicit aria-labelledby (e.g. for a custom header heading) */
  ariaLabelledBy?: string;
  /** Extra class on .fi-modal-content (e.g. flush list content) */
  contentClassName?: string;
  /** Optional trigger element rendered in place */
  trigger?: ReactNode;
  /** Optional modal body content */
  children?: ReactNode;
}

const MODAL_TRANSITION_MS = 300;

export function Modal({
  open,
  onClose,
  width = 'sm',
  slideOver = false,
  slideOverPosition = 'end',
  alignment = 'start',
  heading,
  description,
  eyebrow,
  header,
  icon,
  iconColor = 'primary',
  footer,
  footerSlot,
  footerActionsAlignment = 'start',
  stickyHeader = false,
  stickyFooter = false,
  closeButton = true,
  closeByClickingAway = true,
  closeByEscaping = true,
  autofocus = true,
  alert = false,
  clickThrough = false,
  restoresFocus = true,
  id,
  ariaLabelledBy,
  contentClassName = '',
  trigger,
  children,
}: ModalProps) {
  const autoId = useId();
  const modalId = id ?? autoId;
  const headingId = `${modalId}.heading`;
  const descriptionId = `${modalId}.description`;

  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [stackOrder, setStackOrder] = useState<string[]>(() => modalStack);

  const windowRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Click-through and closing by clicking away are incompatible (source).
  const effectiveCloseByClickingAway = clickThrough
    ? false
    : closeByClickingAway;

  useEffect(() => {
    const sync = () => setStackOrder(modalStack);
    stackListeners.add(sync);
    return () => {
      stackListeners.delete(sync);
    };
  }, []);

  // Open/close lifecycle: scroll lock + stack while open; 300ms leave.
  useEffect(() => {
    if (open) {
      if (!wasOpenRef.current && typeof document !== 'undefined') {
        const active = document.activeElement as HTMLElement | null;
        // Never capture focus from inside our own window (re-render/StrictMode).
        if (active && !windowRef.current?.contains(active)) {
          previousFocusRef.current = active;
        }
      }
      wasOpenRef.current = true;
      setMounted(true);
      setTransitioning(true);
      const transitionTimer = window.setTimeout(
        () => setTransitioning(false),
        MODAL_TRANSITION_MS + 50
      );
      pushModal(modalId);
      if (!clickThrough) acquireScrollLock();

      // Double rAF (modal.js trap activation): let the enter-start state
      // paint before flipping to enter-end, or no transition runs.
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => setEntered(true));
      });

      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
        window.clearTimeout(transitionTimer);
        removeModal(modalId);
        if (!clickThrough) releaseScrollLock();
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      // Restore focus on close (next tick, preventScroll — modal.js), not
      // after the leave transition.
      if (restoresFocus && !clickThrough && previousFocusRef.current) {
        const target = previousFocusRef.current;
        previousFocusRef.current = null;
        requestAnimationFrame(() => {
          if (target.isConnected) target.focus({ preventScroll: true });
        });
      }
    }
    setEntered(false);
    setTransitioning(true);
    const timer = window.setTimeout(
      () => setMounted(false),
      MODAL_TRANSITION_MS
    );
    return () => window.clearTimeout(timer);
  }, [open, modalId, clickThrough, restoresFocus]);

  const stackIndex = stackOrder.indexOf(modalId);
  const isTopModal =
    stackOrder.length === 0 || stackIndex === stackOrder.length - 1;
  const isStackedTop = stackOrder.length > 1 && isTopModal;
  const isStackedUnder =
    stackOrder.length > 1 && stackIndex >= 0 && !isTopModal;

  const hasHeader = Boolean(heading || header);
  // When Escape does not close, the close button stays tabbable as the only
  // keyboard dismissal, so the window itself takes initial focus (source).
  const windowAutofocusedByDefault =
    closeButton && !closeByEscaping && hasHeader;

  // Initial focus (Alpine x-trap autofocus), top modal only.
  useEffect(() => {
    if (!open || !mounted || clickThrough || autofocus === false) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        const win = windowRef.current;
        if (!win) return;
        if (autofocus === 'window' || windowAutofocusedByDefault) {
          win.focus({ preventScroll: true });
          return;
        }
        const autoFocusEl = win.querySelector<HTMLElement>('[autofocus]');
        if (autoFocusEl) {
          autoFocusEl.focus({ preventScroll: true });
          return;
        }
        const focusables = getFocusableElements(win);
        (focusables[0] ?? win).focus({ preventScroll: true });
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
    // windowAutofocusedByDefault is derived from props fixed per open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted, clickThrough, autofocus]);

  // Escape (topmost only) + focus trap.
  useEffect(() => {
    if (!open || !isTopModal) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closeByEscaping) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || clickThrough || !windowRef.current) return;
      const focusables = getFocusableElements(windowRef.current);
      if (focusables.length === 0) {
        event.preventDefault();
        windowRef.current.focus({ preventScroll: true });
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey) {
        if (active === first || !windowRef.current.contains(active)) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (active === last || !windowRef.current.contains(active)) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, isTopModal, closeByEscaping, clickThrough]);

  // Text-selection close prevention (modal.js): a drag that starts inside
  // the window and ends on the backdrop must not close the modal.
  useEffect(() => {
    if (!open || !effectiveCloseByClickingAway) return;
    let mouseDownTime = 0;
    let mouseDownOnWindow = false;
    let suppressClick = false;

    const onMouseDown = (event: MouseEvent) => {
      mouseDownTime = Date.now();
      mouseDownOnWindow = Boolean(
        windowRef.current?.contains(event.target as Node)
      );
    };
    const onMouseUp = (event: MouseEvent) => {
      const isClick = Date.now() - mouseDownTime < 75;
      const upOutsideWindow = !windowRef.current?.contains(
        event.target as Node
      );
      suppressClick = mouseDownOnWindow && upOutsideWindow && !isClick;
      mouseDownOnWindow = false;
    };
    const onClickCapture = (event: MouseEvent) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.stopPropagation();
      event.preventDefault();
    };

    document.addEventListener('mousedown', onMouseDown, true);
    document.addEventListener('mouseup', onMouseUp, true);
    document.addEventListener('click', onClickCapture, true);
    return () => {
      document.removeEventListener('mousedown', onMouseDown, true);
      document.removeEventListener('mouseup', onMouseUp, true);
      document.removeEventListener('click', onClickCapture, true);
    };
  }, [open, effectiveCloseByClickingAway]);

  const isScreen = width === 'screen';
  const hasContent =
    children !== undefined && children !== null && children !== false;
  const hasFooter =
    (footerSlot !== undefined && footerSlot !== null && footerSlot !== false) ||
    (footer !== undefined && footer !== null && footer !== false);
  const isStartAlignment = alignment === 'start' || alignment === 'left';
  const isColoredIcon = iconColor !== 'gray';
  const iconBadgeStyle = isColoredIcon
    ? getSemanticColorStyle(iconColor, 'text')
    : undefined;
  // Icon + heading only (no eyebrow/description), start-aligned: the header
  // row vertically centers (fi-vertical-align-center).
  const verticalAlignCenter = Boolean(
    icon && heading && !eyebrow && !description && isStartAlignment && !header
  );

  const rootClasses = [
    'fi-modal',
    'fi-modal-open',
    slideOver ? 'fi-modal-slide-over' : '',
    slideOver
      ? slideOverPosition === 'start'
        ? 'fi-modal-slide-over-from-start'
        : 'fi-modal-slide-over-from-end'
      : '',
    stickyHeader ? 'fi-modal-has-sticky-header' : '',
    stickyFooter ? 'fi-modal-has-sticky-footer' : '',
    isScreen ? 'fi-width-screen' : '',
    clickThrough ? 'fi-modal-click-through' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const overlayClasses = [
    'fi-modal-close-overlay',
    isStackedTop ? 'fi-modal-stacked-top' : '',
    entered && !isStackedUnder ? 'opacity-100' : 'opacity-0',
  ]
    .filter(Boolean)
    .join(' ');

  const ctnClasses = [
    'fi-modal-window-ctn',
    effectiveCloseByClickingAway ? 'fi-clickable' : '',
    isStackedTop ? 'fi-modal-stacked-top' : '',
    // Non-sticky centered modals scroll on the container; sticky ones
    // scroll inside the window (max-h) instead.
    !slideOver && !isScreen && !stickyHeader && !stickyFooter
      ? 'fi-modal-ctn-scrolls'
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  // Enter/leave states (modal.css fi-transition-*): slide-over translates
  // only; centered scales+fades; screen width has no window transition.
  const transitionClasses = isScreen
    ? ''
    : slideOver
      ? slideOverPosition === 'start'
        ? entered
          ? 'translate-x-0'
          : '-translate-x-full rtl:translate-x-full'
        : entered
          ? 'translate-x-0'
          : 'translate-x-full rtl:-translate-x-full'
      : entered
        ? 'scale-100 opacity-100'
        : 'scale-95 opacity-0';

  const windowClasses = [
    'fi-modal-window',
    closeButton && hasHeader ? 'fi-modal-window-has-close-btn' : '',
    hasContent ? 'fi-modal-window-has-content' : '',
    hasFooter ? 'fi-modal-window-has-footer' : '',
    icon && !header ? 'fi-modal-window-has-icon' : '',
    `fi-align-${alignment}`,
    `fi-width-${width}`,
    // duration-300 applies only during enter/leave (fi-transition-enter/leave)
    transitioning ? 'fi-transition-enter fi-transition-leave' : '',
    transitionClasses,
  ]
    .filter(Boolean)
    .join(' ');

  const modalPortal =
    mounted && typeof document !== 'undefined'
      ? createPortal(
          <div
            id={modalId}
            role={alert ? 'alertdialog' : 'dialog'}
            aria-modal={clickThrough ? false : true}
            aria-labelledby={
              ariaLabelledBy ?? (heading ? headingId : undefined)
            }
            aria-describedby={
              description && heading && !header ? descriptionId : undefined
            }
            tabIndex={-1}
            className={rootClasses}
          >
            {!clickThrough && (
              <div aria-hidden="true" className={overlayClasses} />
            )}

            <div
              className={ctnClasses}
              onClick={(event) => {
                if (
                  effectiveCloseByClickingAway &&
                  event.target === event.currentTarget
                ) {
                  onClose();
                }
              }}
            >
              <div
                ref={windowRef}
                tabIndex={-1}
                className={windowClasses}
              >
                {hasHeader && (
                  <div
                    className={`fi-modal-header ${verticalAlignCenter ? 'fi-vertical-align-center' : ''}`.trim()}
                  >
                    {closeButton && (
                      <IconButton
                        icon="o-x-mark"
                        label="Close"
                        color="gray"
                        iconSize="lg"
                        tabIndex={closeByEscaping ? -1 : undefined}
                        className="fi-modal-close-btn"
                        onClick={onClose}
                      />
                    )}

                    {header ?? (
                      <>
                        {icon && (
                          <div className="fi-modal-icon-ctn">
                            <div
                              className={`fi-modal-icon-bg ${isColoredIcon ? 'fi-color' : ''}`.trim()}
                              style={iconBadgeStyle}
                            >
                              <Icon name={icon} size="lg" />
                            </div>
                          </div>
                        )}

                        <div>
                          {heading && eyebrow && (
                            <p className="fi-modal-eyebrow">{eyebrow}</p>
                          )}
                          {heading && (
                            <ModalHeading id={headingId}>
                              {heading}
                            </ModalHeading>
                          )}
                          {description && (
                            <ModalDescription id={descriptionId}>
                              {description}
                            </ModalDescription>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                )}

                {hasContent && (
                  <div
                    className={`fi-modal-content ${contentClassName}`.trim()}
                  >
                    {children}
                  </div>
                )}

                {hasFooter && (
                  <div
                    className={`fi-modal-footer fi-align-${footerActionsAlignment}`}
                  >
                    {footerSlot ?? (
                      <div className="fi-modal-footer-actions">{footer}</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {trigger && <div className="fi-modal-trigger">{trigger}</div>}
      {modalPortal}
    </>
  );
}
