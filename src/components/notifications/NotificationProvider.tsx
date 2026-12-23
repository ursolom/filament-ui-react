/**
 * NotificationProvider & ToastViewport — NOTIF-001 & NOTIF-006
 *
 * Pinned source:
 * - packages/notifications/src/Livewire/Notifications.php
 * - packages/notifications/resources/views/notifications.blade.php
 * - packages/notifications/resources/css/notifications.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-no fixed inset-4 (16px) z-50 pointer-events-none flex gap-3; cards pointer-events-auto.
 * - Default duration = 6000ms; persistent() = no auto-dismiss.
 * - Transition duration-300; enter opacity-0 + 48px translate from edge (RTL-aware); leave opacity-0 scale-95.
 * - Caps queue at MAX_NOTIFICATION_NODES = 100.
 *
 * - Default alignment Right / vertical Start (Notifications.php:39-41).
 * - Hover/focus pauses auto-dismiss preserving remaining duration.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Notification } from './Notification';
import { defaultNotificationMailbox, type NotificationMailbox } from './NotificationMailbox';
import {
  DEFAULT_NOTIFICATION_DURATION,
  generateNotificationId,
  MAX_NOTIFICATION_NODES,
  NOTIFICATION_TRANSITION_MS,
  type NotificationAlignment,
  type NotificationPayload,
  type NotificationVerticalAlignment,
} from './types';

type ToastPhase = 'entering' | 'visible' | 'leaving';

interface ManagedToast extends NotificationPayload {
  phase: ToastPhase;
  paused: boolean;
  remainingMs: number | null;
  startedAt: number | null;
}

export type ToastInput = Omit<NotificationPayload, 'id'> & { id?: string };

export interface NotificationContextValue {
  toasts: readonly ManagedToast[];
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  clearAll: () => void;
  pullFromMailbox: (scopes?: readonly string[]) => void;
  pushBroadcast: (payload: ToastInput) => string;
  alignment: NotificationAlignment;
  verticalAlignment: NotificationVerticalAlignment;
  setAlignment: (alignment: NotificationAlignment) => void;
  setVerticalAlignment: (verticalAlignment: NotificationVerticalAlignment) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export interface NotificationProviderProps {
  /** Horizontal alignment (default 'right' — Alignment::Right) */
  defaultAlignment?: NotificationAlignment;
  /** Vertical alignment (default 'start' — VerticalAlignment::Start) */
  defaultVerticalAlignment?: NotificationVerticalAlignment;
  /** Optional custom mailbox instance */
  mailbox?: NotificationMailbox;
  children: ReactNode;
}

function getEnterClass(
  alignment: NotificationAlignment,
  verticalAlignment: NotificationVerticalAlignment
): string {
  if (alignment === 'left') return 'fi-no-notification-enter-left-edge';
  if (alignment === 'right') return 'fi-no-notification-enter-right-edge';
  if (alignment === 'start') return 'fi-no-notification-enter-start-edge';
  if (alignment === 'end') return 'fi-no-notification-enter-end-edge';
  if (verticalAlignment === 'end') return 'fi-no-notification-enter-center-bottom';
  return 'fi-no-notification-enter-center-top';
}

export interface ToastViewportProps {
  alignment?: NotificationAlignment;
  verticalAlignment?: NotificationVerticalAlignment;
}

export function ToastViewport({
  alignment: overrideAlign,
  verticalAlignment: overrideVAlign,
}: ToastViewportProps) {
  const ctx = useContext(NotificationContext);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!ctx || !mounted) return null;

  const alignment = overrideAlign ?? ctx.alignment;
  const verticalAlignment = overrideVAlign ?? ctx.verticalAlignment;

  const alignClass = `fi-no-align-${alignment}`;

  const vAlignClass =
    verticalAlignment === 'start'
      ? 'fi-no-valign-start'
      : verticalAlignment === 'center'
        ? 'fi-no-valign-center'
        : 'fi-no-valign-end';

  const enterClass = getEnterClass(alignment, verticalAlignment);

  return createPortal(
    <div
      className={`fi-no ${alignClass} ${vAlignClass}`}
      role="region"
      aria-label="Notifications"
    >
      {ctx.toasts.map((item) => {
        const transitionClass =
          item.phase === 'entering'
            ? enterClass
            : item.phase === 'leaving'
              ? 'fi-no-notification-leave'
              : 'fi-no-notification-visible';

        return (
          <ToastItem
            key={item.id}
            item={item}
            transitionClassName={transitionClass}
          />
        );
      })}
    </div>,
    document.body
  );
}

const ToastItemTimersContext = createContext<{
  pause: (id: string) => void;
  resume: (id: string) => void;
  dismiss: (id: string) => void;
} | null>(null);

function ToastItem({
  item,
  transitionClassName,
}: {
  item: ManagedToast;
  transitionClassName: string;
}) {
  const timers = useContext(ToastItemTimersContext);
  return (
    <Notification
      title={item.title}
      body={item.body}
      date={item.date}
      status={item.status}
      icon={item.icon}
      iconColor={item.iconColor}
      actions={item.actions}
      closeButton={item.closeButton !== false}
      onClose={() => timers?.dismiss(item.id)}
      onMouseEnter={() => timers?.pause(item.id)}
      onMouseLeave={() => timers?.resume(item.id)}
      onFocus={() => timers?.pause(item.id)}
      onBlur={() => timers?.resume(item.id)}
      transitionClassName={transitionClassName}
    />
  );
}

export function NotificationProvider({
  defaultAlignment = 'right',
  defaultVerticalAlignment = 'start',
  mailbox = defaultNotificationMailbox,
  children,
}: NotificationProviderProps) {
  const [toasts, setToasts] = useState<ManagedToast[]>([]);
  const [alignment, setAlignment] = useState<NotificationAlignment>(defaultAlignment);
  const [verticalAlignment, setVerticalAlignment] =
    useState<NotificationVerticalAlignment>(defaultVerticalAlignment);

  const timersRef = useRef<Map<string, number>>(new Map());
  const lastToastRef = useRef<{ key: string; id: string; at: number } | null>(null);
  const removeTimersRef = useRef<Map<string, number>>(new Map());

  const clearTimer = useCallback((id: string) => {
    const t = timersRef.current.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) =>
        prev.map((item) => (item.id === id ? { ...item, phase: 'leaving' } : item))
      );
      if (removeTimersRef.current.has(id)) return;
      const rt = window.setTimeout(() => {
        removeTimersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, NOTIFICATION_TRANSITION_MS);
      removeTimersRef.current.set(id, rt);
    },
    [clearTimer]
  );

  const scheduleDismiss = useCallback(
    (id: string, delayMs: number) => {
      clearTimer(id);
      const t = window.setTimeout(() => {
        timersRef.current.delete(id);
        dismiss(id);
      }, Math.max(0, delayMs));
      timersRef.current.set(id, t);
    },
    [clearTimer, dismiss]
  );

  const toast = useCallback(
    (input: ToastInput): string => {
      // Duplicate-toast guard: the same title/body/status fired twice
      // in quick succession (handler + host, double submit) shows once.
      const dedupeKey = [
        typeof input.title === 'string' ? input.title : '',
        typeof input.body === 'string' ? input.body : '',
        input.status ?? '',
      ].join('|');
      const now = Date.now();
      if (
        !input.id &&
        dedupeKey !== '||' &&
        lastToastRef.current?.key === dedupeKey &&
        now - lastToastRef.current.at < 1000
      ) {
        return lastToastRef.current.id;
      }
      const id = input.id ?? generateNotificationId('toast');
      lastToastRef.current = { key: dedupeKey, id, at: now };
      const isPersistent = input.persistent === true || input.duration === null;
      const durationMs = isPersistent
        ? null
        : (input.duration ?? DEFAULT_NOTIFICATION_DURATION);

      const newToast: ManagedToast = {
        ...input,
        id,
        duration: durationMs,
        persistent: isPersistent,
        phase: 'entering',
        paused: false,
        remainingMs: durationMs,
        startedAt: durationMs !== null ? Date.now() : null,
      };

      // Re-toasting an id that is mid-leave must cancel its removal
      // timer, or the new toast would vanish after the transition.
      const pendingRemoval = removeTimersRef.current.get(id);
      if (pendingRemoval !== undefined) {
        window.clearTimeout(pendingRemoval);
        removeTimersRef.current.delete(id);
      }
      setToasts((prev) => {
        if (prev.some((t) => t.id === id && t.phase !== 'leaving')) {
          return prev;
        }
        const next = [...prev.filter((t) => t.id !== id), newToast];
        if (next.length > MAX_NOTIFICATION_NODES) {
          const evicted = next.splice(0, next.length - MAX_NOTIFICATION_NODES);
          evicted.forEach((e) => clearTimer(e.id));
        }
        return next;
      });

      // Trigger enter -> visible transition on next frame
      if (typeof window !== 'undefined') {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            setToasts((prev) =>
              prev.map((item) =>
                item.id === id && item.phase === 'entering'
                  ? { ...item, phase: 'visible' }
                  : item
              )
            );
          });
        });

        if (durationMs !== null) {
          scheduleDismiss(id, durationMs);
        }
      }

      return id;
    },
    [clearTimer, scheduleDismiss]
  );

  const pause = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) =>
        prev.map((item) => {
          if (item.id !== id || item.paused || item.remainingMs === null) return item;
          const elapsed = item.startedAt ? Date.now() - item.startedAt : 0;
          return {
            ...item,
            paused: true,
            remainingMs: Math.max(0, item.remainingMs - elapsed),
            startedAt: null,
          };
        })
      );
    },
    [clearTimer]
  );

  const resume = useCallback(
    (id: string) => {
      setToasts((prev) =>
        prev.map((item) => {
          if (item.id !== id || !item.paused || item.remainingMs === null) return item;
          scheduleDismiss(id, item.remainingMs);
          return {
            ...item,
            paused: false,
            startedAt: Date.now(),
          };
        })
      );
    },
    [scheduleDismiss]
  );

  const clearAll = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current.clear();
    let clearedIds = new Set<string>();
    setToasts((prev) => {
      clearedIds = new Set(prev.map((item) => item.id));
      return prev.map((item) => ({ ...item, phase: 'leaving' as const }));
    });
    window.setTimeout(() => {
      // Only remove the toasts clearAll saw; ones toasted during the
      // leave transition must survive.
      setToasts((prev) => prev.filter((item) => !clearedIds.has(item.id)));
    }, NOTIFICATION_TRANSITION_MS);
  }, []);

  const pullFromMailbox = useCallback(
    (scopes?: readonly string[]) => {
      const drained = mailbox.pull(scopes);
      drained.forEach((item) => toast(item));
    },
    [mailbox, toast]
  );

  const pushBroadcast = useCallback(
    (payload: ToastInput): string => {
      return toast(payload);
    },
    [toast]
  );

  // Clean up timers on unmount
  useEffect(() => {
    const tMap = timersRef.current;
    const rMap = removeTimersRef.current;
    return () => {
      tMap.forEach((t) => window.clearTimeout(t));
      tMap.clear();
      rMap.forEach((t) => window.clearTimeout(t));
      rMap.clear();
    };
  }, []);

  // Drain any pending mailbox notifications on mount
  useEffect(() => {
    if (mailbox.hasPending()) {
      pullFromMailbox();
    }
  }, [mailbox, pullFromMailbox]);

  const contextValue = useMemo<NotificationContextValue>(
    () => ({
      toasts,
      toast,
      dismiss,
      clearAll,
      pullFromMailbox,
      pushBroadcast,
      alignment,
      verticalAlignment,
      setAlignment,
      setVerticalAlignment,
    }),
    [
      toasts,
      toast,
      dismiss,
      clearAll,
      pullFromMailbox,
      pushBroadcast,
      alignment,
      verticalAlignment,
    ]
  );

  const timersApi = useMemo(
    () => ({ pause, resume, dismiss }),
    [pause, resume, dismiss]
  );

  return (
    <NotificationContext.Provider value={contextValue}>
      <ToastItemTimersContext.Provider value={timersApi}>
        {children}
        <ToastViewport />
      </ToastItemTimersContext.Provider>
    </NotificationContext.Provider>
  );
}

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used inside a <NotificationProvider>');
  }
  return ctx;
}
