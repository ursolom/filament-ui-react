/**
 * Modal, ModalHeading & ModalDescription — PRIM-024-001
 *
 * Source:
 * - packages/support/resources/views/components/modal/index.blade.php
 * - packages/support/resources/views/components/modal/heading.blade.php
 * - packages/support/resources/views/components/modal/description.blade.php
 * - packages/support/resources/css/components/modal.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Overlay: fixed inset-0 z-40 (z-50 top stacked; lower stacked fades opacity-0),
 *   bg-gray-950/50 dark:bg-gray-950/75, duration-300.
 * - Window: centered rounded-xl shadow-xl ring, default width 'sm' (384px);
 *   slide-over full height (h-dvh) from start/end (RTL mirrored); screen full viewport.
 * - Header/content/footer 24px horizontal padding (px-6); align-start with icon content ps-[5.25rem].
 * - Sticky header/footer; close IconButton at end-4 top-4 (slide-over end-6 top-5).
 * - 300ms scale-95/opacity (centered) and translate-x-full (slide-over) transitions.
 * - role="dialog" or "alertdialog", aria-modal="true", aria-labelledby/describedby wired.
 *
 * INFERRED / TODO-VERIFY:
 * - Body scroll lock reference count & focus-trap loop implementation details
 *   (exact Alpine focus-trap/scroll-lock source is UNVERIFIED per §13).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon / IconButton) only. Tokens only.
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

export type ModalAlignment = 'start' | 'center';
export type ModalFooterAlignment =
  | 'start'
  | 'left'
  | 'center'
  | 'end'
  | 'right'
  | 'between'
  | 'justify';

// Module-level modal stack & scroll-lock refcount
let modalStack: string[] = [];
const stackListeners = new Set<() => void>();
let scrollLockCount = 0;
let previousBodyOverflow = '';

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

function lockBodyScroll() {
  if (typeof document === 'undefined') {
    return;
  }
  if (scrollLockCount === 0) {
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  scrollLockCount += 1;
}

function unlockBodyScroll() {
  if (typeof document === 'undefined') {
    return;
  }
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.style.overflow = previousBodyOverflow;
  }
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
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
  /** Heading content */
  heading?: ReactNode;
  /** Description content */
  description?: ReactNode;
  /** Eyebrow label above heading */
  eyebrow?: ReactNode;
  /** Optional header icon (Heroicon name or alias) */
  icon?: IconName;
  /** Semantic icon badge color (default 'primary') */
  iconColor?: FilamentColor;
  /** Footer slot (typically wrapped in <Actions>) */
  footer?: ReactNode;
  /** Footer actions alignment (default matches header alignment) */
  footerActionsAlignment?: ModalFooterAlignment;
  /** Sticky header with bottom border */
  stickyHeader?: boolean;
  /** Sticky footer with top border */
  stickyFooter?: boolean;
  /** Render close IconButton (default true) */
  closeButton?: boolean;
  /** Close when clicking overlay backdrop (default true) */
  closeByClickingAway?: boolean;
  /** Close when pressing Escape (default true) */
  closeByEscaping?: boolean;
  /** Uses role="alertdialog" instead of "dialog" */
  alert?: boolean;
  /** Allows pointer events through overlay container */
  clickThrough?: boolean;
  /** Restore focus to previously focused element on close (default true) */
  restoresFocus?: boolean;
  /** Optional id for modal window */
  id?: string;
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
  icon,
  iconColor = 'primary',
  footer,
  footerActionsAlignment,
  stickyHeader = false,
  stickyFooter = false,
  closeButton = true,
  closeByClickingAway = true,
  closeByEscaping = true,
  alert = false,
  clickThrough = false,
  restoresFocus = true,
  id,
  trigger,
  children,
}: ModalProps) {
  const autoId = useId();
  const modalId = id ?? autoId;
  const headingId = `${modalId}-heading`;
  const descriptionId = `${modalId}-description`;

  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  const [stackOrder, setStackOrder] = useState<string[]>(() => modalStack);

  const windowRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const sync = () => setStackOrder(modalStack);
    stackListeners.add(sync);
    return () => {
      stackListeners.delete(sync);
    };
  }, []);

  // Enter / exit mount lifecycle matching 300ms transition
  useEffect(() => {
    if (open) {
      if (typeof document !== 'undefined') {
        previousFocusRef.current = document.activeElement as HTMLElement | null;
      }
      setMounted(true);
      pushModal(modalId);
      lockBodyScroll();

      const frame = requestAnimationFrame(() => {
        setEntered(true);
      });

      return () => {
        cancelAnimationFrame(frame);
        removeModal(modalId);
        unlockBodyScroll();
      };
    }

    setEntered(false);
    const timer = window.setTimeout(() => {
      setMounted(false);
      if (restoresFocus && previousFocusRef.current) {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    }, MODAL_TRANSITION_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, modalId, restoresFocus]);

  // Initial focus inside modal window when opened
  useEffect(() => {
    if (!open || !mounted) {
      return;
    }
    const timer = requestAnimationFrame(() => {
      const win = windowRef.current;
      if (!win) {
        return;
      }
      const autoFocusEl = win.querySelector<HTMLElement>('[autofocus]');
      if (autoFocusEl) {
        autoFocusEl.focus();
        return;
      }
      const focusables = getFocusableElements(win);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        win.focus();
      }
    });
    return () => cancelAnimationFrame(timer);
  }, [open, mounted]);

  const stackIndex = stackOrder.indexOf(modalId);
  const isTopModal =
    stackOrder.length === 0 || stackIndex === stackOrder.length - 1;
  const isStackedTop = stackOrder.length > 1 && isTopModal;
  const isStackedUnder = stackOrder.length > 1 && stackIndex >= 0 && !isTopModal;

  // Escape key & focus trap (top modal only)
  useEffect(() => {
    if (!open || !isTopModal) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && closeByEscaping) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab' && windowRef.current) {
        const focusables = getFocusableElements(windowRef.current);
        if (focusables.length === 0) {
          event.preventDefault();
          windowRef.current.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (event.shiftKey) {
          if (active === first || !windowRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !windowRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, isTopModal, closeByEscaping]);

  const isScreen = width === 'screen';
  const hasHeader = Boolean(heading || description || eyebrow || icon);
  const hasSticky = stickyHeader || stickyFooter;
  const isColoredIcon = iconColor !== 'gray';
  const iconBadgeStyle = isColoredIcon
    ? getSemanticColorStyle(iconColor, 'text')
    : undefined;

  const resolvedFooterAlign = footerActionsAlignment ?? alignment;

  const isBackdropClickable = closeByClickingAway && !clickThrough;

  const overlayClasses = [
    'fi-modal-close-overlay',
    isBackdropClickable ? 'fi-modal-clickable' : '',
    isStackedTop ? 'fi-modal-stacked-top' : '',
    isStackedUnder ? 'fi-modal-stacked-under' : '',
    entered && !isStackedUnder ? 'opacity-100' : 'opacity-0',
  ]
    .filter(Boolean)
    .join(' ');

  const ctnClasses = [
    'fi-modal-window-ctn',
    isBackdropClickable ? 'fi-modal-clickable' : '',
    isStackedTop ? 'fi-modal-stacked-top' : '',
    slideOver ? 'fi-modal-slide-over' : '',
    isScreen ? 'fi-modal-screen' : '',
    clickThrough ? 'fi-modal-click-through' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const transitionClasses = slideOver
    ? slideOverPosition === 'start'
      ? entered
        ? 'translate-x-0 opacity-100'
        : '-translate-x-full rtl:translate-x-full opacity-0'
      : entered
        ? 'translate-x-0 opacity-100'
        : 'translate-x-full rtl:-translate-x-full opacity-0'
    : entered
      ? 'scale-100 opacity-100'
      : 'scale-95 opacity-0';

  const windowClasses = [
    'fi-modal-window',
    `fi-width-${width}`,
    slideOver ? 'fi-modal-slide-over-window' : '',
    slideOver
      ? slideOverPosition === 'start'
        ? 'fi-modal-slide-over-from-start'
        : 'fi-modal-slide-over-from-end'
      : '',
    isScreen ? 'fi-modal-screen-window' : '',
    hasSticky ? 'fi-modal-has-sticky' : '',
    transitionClasses,
  ]
    .filter(Boolean)
    .join(' ');

  const modalPortal =
    mounted && typeof document !== 'undefined'
      ? createPortal(
          <div className="fi-modal fi-modal-open">
            {!clickThrough && (
              <div
                aria-hidden="true"
                className={overlayClasses}
                onClick={closeByClickingAway ? onClose : undefined}
              />
            )}

            <div
              className={ctnClasses}
              onClick={(event) => {
                if (
                  closeByClickingAway &&
                  !clickThrough &&
                  event.target === event.currentTarget
                ) {
                  onClose();
                }
              }}
            >
              <div
                ref={windowRef}
                id={modalId}
                role={alert ? 'alertdialog' : 'dialog'}
                aria-modal="true"
                aria-labelledby={heading ? headingId : undefined}
                aria-describedby={description ? descriptionId : undefined}
                tabIndex={-1}
                className={windowClasses}
              >
                {closeButton && (
                  <div
                    className={`fi-modal-close-btn ${slideOver ? 'fi-modal-close-btn-slide-over' : ''}`.trim()}
                  >
                    <IconButton
                      icon="o-x-mark"
                      label="Close"
                      color="gray"
                      size="lg"
                      onClick={onClose}
                    />
                  </div>
                )}

                {hasHeader && (
                  <div
                    className={`fi-modal-header fi-align-${alignment} ${stickyHeader ? 'fi-sticky' : ''}`.trim()}
                  >
                    {icon && (
                      <div className="fi-modal-icon-ctn">
                        <div
                          className={`fi-modal-icon-bg ${alignment === 'center' ? 'fi-align-center' : ''} ${isColoredIcon ? 'fi-color' : ''}`.trim()}
                          style={iconBadgeStyle}
                        >
                          <Icon name={icon} size="lg" />
                        </div>
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      {eyebrow && (
                        <p className="fi-modal-eyebrow">{eyebrow}</p>
                      )}
                      {heading && (
                        <ModalHeading
                          id={headingId}
                          className={
                            closeButton
                              ? alignment === 'center'
                                ? 'fi-has-close-btn-center'
                                : 'fi-has-close-btn-start'
                              : ''
                          }
                        >
                          {heading}
                        </ModalHeading>
                      )}
                      {description && (
                        <ModalDescription id={descriptionId}>
                          {description}
                        </ModalDescription>
                      )}
                    </div>
                  </div>
                )}

                {children !== undefined && (
                  <div
                    className={`fi-modal-content ${alignment === 'start' && icon ? 'fi-align-start-with-icon' : ''}`.trim()}
                  >
                    {children}
                  </div>
                )}

                {footer !== undefined && (
                  <div
                    className={`fi-modal-footer ${stickyFooter ? 'fi-sticky' : ''}`.trim()}
                  >
                    <div
                      className={`fi-modal-footer-actions fi-align-${resolvedFooterAlign}`}
                    >
                      {footer}
                    </div>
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
