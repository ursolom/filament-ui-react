/**
 * Phase 3 — Notifications Gallery (/gallery/notifications)
 *
 * Role 3 — Component Engineer
 * Validates NOTIF-001 through NOTIF-007 across both themes (Demo Blue/Albert Sans &
 * Production Amber/Inter), light/dark modes, and LTR/RTL.
 *
 * Tokens only — zero hard-coded hex values. No invented backend/WebSocket servers.
 */

import { useEffect, useState } from 'react';
import {
  Badge,
  Button,
  ButtonGroup,
  Link,
  Section,
} from '../components/primitives';
import {
  createBroadcastHandler,
  DatabaseNotificationsBell,
  defaultNotificationMailbox,
  DEFAULT_NOTIFICATION_DURATION,
  generateNotificationId,
  Notification,
  NotificationProvider,
  useDatabaseNotifications,
  useNotifications,
  type DatabaseNotificationRecord,
  type NotificationAlignment,
  type NotificationVerticalAlignment,
} from '../components/notifications';
import { Grid } from '../components/schemas';
import {
  applyTextDirection,
  applyThemeMode,
  applyThemeVariant,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
  type ThemeVariant,
} from '../tokens/theme';

function minutesAgoIso(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}

const SEED_DB_NOTIFICATIONS: DatabaseNotificationRecord[] = [
  {
    id: 'db-1',
    readAt: null,
    createdAt: minutesAgoIso(4),
    data: {
      title: 'Order #1042 shipped',
      body: 'Carrier scanned package at the Amsterdam hub.',
      status: 'success',
      actions: [{ id: 'view', label: 'View order', color: 'primary', close: false }],
    },
  },
  {
    id: 'db-2',
    readAt: null,
    createdAt: minutesAgoIso(22),
    data: {
      title: 'Low inventory alert',
      body: 'Filament Tokens Kit is down to 3 units.',
      status: 'warning',
    },
  },
  {
    id: 'db-3',
    readAt: null,
    createdAt: minutesAgoIso(65),
    data: {
      title: 'Webhook delivery failed',
      body: 'Endpoint returned HTTP 502 after 3 retries.',
      status: 'danger',
    },
  },
  {
    id: 'db-4',
    readAt: minutesAgoIso(180),
    createdAt: minutesAgoIso(240),
    data: {
      title: 'Weekly digest ready',
      body: 'Your Q4 revenue summary PDF is available.',
      status: 'info',
    },
  },
  {
    id: 'db-5',
    readAt: minutesAgoIso(480),
    createdAt: minutesAgoIso(600),
    data: {
      title: 'Comment posted',
      body: 'Grace Hopper replied to "Release checklist".',
      status: 'gray',
      icon: 'o-chat-bubble-left-ellipsis',
    },
  },
  {
    id: 'db-6',
    readAt: minutesAgoIso(1440),
    createdAt: minutesAgoIso(1600),
    data: {
      title: 'Backup completed',
      body: 'Nightly LocalStorage snapshot verified cleanly.',
      status: 'success',
    },
  },
];

function NotificationsGalleryInner({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const [themeVariant, setThemeVariant] = useState<ThemeVariant>('demo');
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => readStoredThemeMode());
  const [dir, setDir] = useState<TextDirection>('ltr');

  const {
    toasts,
    toast,
    clearAll,
    pullFromMailbox,
    pushBroadcast,
    alignment,
    verticalAlignment,
    setAlignment,
    setVerticalAlignment,
  } = useNotifications();

  const db = useDatabaseNotifications({
    initialItems: SEED_DB_NOTIFICATIONS,
    pollInterval: null, // gallery is purely client-side
  });

  const [mailboxPendingCount, setMailboxPendingCount] = useState(0);
  const [broadcastHandler] = useState(() =>
    createBroadcastHandler({
      onNotification: (payload) => pushBroadcast(payload),
      onDatabaseRefresh: () => {
        db.addNotification({
          id: generateNotificationId('db-bc'),
          readAt: null,
          createdAt: new Date().toISOString(),
          data: {
            title: 'Broadcast synced to inbox',
            body: 'Triggered optional onDatabaseRefresh callback (client demo).',
            status: 'info',
          },
        });
      },
    })
  );

  useEffect(() => {
    applyThemeVariant(themeVariant);
  }, [themeVariant]);

  useEffect(() => {
    applyThemeMode(themeMode);
  }, [themeMode]);

  useEffect(() => {
    applyTextDirection(dir);
  }, [dir]);

  const queueMailboxDemo = () => {
    defaultNotificationMailbox.push({
      id: generateNotificationId('mbx'),
      title: 'Queued in NotificationMailbox',
      body: 'Stored in pending scope until pulled into the toast stack.',
      status: 'info',
    });
    setMailboxPendingCount((c) => c + 1);
  };

  const drainMailboxDemo = () => {
    pullFromMailbox();
    setMailboxPendingCount(0);
  };

  const fireBroadcastDemo = (idOverride?: string) => {
    const id = idOverride ?? generateNotificationId('bc');
    broadcastHandler({
      id,
      title: 'Broadcast notification',
      body: idOverride
        ? 'Deduplicated event (id: bc-fixed-id) — firing again ignores duplicate.'
        : 'Dispatched via client broadcast handler (no WebSocket server invented).',
      status: 'info',
      icon: 'o-signal',
    });
  };

  const fireDatabasePush = () => {
    db.addNotification({
      id: generateNotificationId('db'),
      readAt: null,
      createdAt: new Date().toISOString(),
      data: {
        title: 'New database notification',
        body: 'Added client-side to the bell inbox with unread start bar.',
        status: 'success',
      },
    });
    toast({
      title: 'Saved to database inbox',
      body: `Unread count is now ${db.unreadCount + 1}.`,
      status: 'success',
      duration: 3500,
    });
  };

  const alignments: readonly NotificationAlignment[] = ['start', 'center', 'end'];
  const vAlignments: readonly NotificationVerticalAlignment[] = ['start', 'center', 'end'];

  return (
    <div className="min-h-screen bg-fi-body text-fi-text">
      {/* Gallery Header */}
      <header className="sticky top-0 z-20 border-b border-fi-border bg-fi-surface">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-6 md:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color="primary" size="sm">
                Phase 3 · Notifications (7/7)
              </Badge>
              <Link
                href="/gallery/tokens"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/tokens');
                }}
              >
                /gallery/tokens
              </Link>
              <Link
                href="/gallery"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery');
                }}
              >
                /gallery (Primitives 28/28)
              </Link>
              <Link
                href="/gallery/schemas"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/schemas');
                }}
              >
                /gallery/schemas (24/24)
              </Link>
              <Link
                href="/gallery/forms"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/forms');
                }}
              >
                /gallery/forms (33/33)
              </Link>
              <Link
                href="/gallery/infolists"
                color="gray"
                size="sm"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/gallery/infolists');
                }}
              >
                /gallery/infolists (9/9)
              </Link>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-fi-text sm:text-3xl">
              Component Gallery — Notifications (7/7)
            </h1>
            <p className="text-sm text-fi-muted">
              NotificationOverview, Notification (toast), LivewireNotifications stack,
              DatabaseNotification, DatabaseNotificationsModal + Bell, BroadcastNotification
              contract, and NotificationMailbox queue.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <DatabaseNotificationsBell
              items={db.items}
              loading={db.loading}
              perPage={4}
              onMarkAsRead={db.markAsRead}
              onMarkAsUnread={db.markAsUnread}
              onMarkAllAsRead={db.markAllAsRead}
              onRemove={db.removeNotification}
              onClearAll={db.clearNotifications}
            />

            <ButtonGroup>
              <Button
                size="sm"
                color={themeVariant === 'demo' ? 'primary' : 'gray'}
                pressed={themeVariant === 'demo'}
                onClick={() => setThemeVariant('demo')}
              >
                Demo (Blue)
              </Button>
              <Button
                size="sm"
                color={themeVariant === 'production' ? 'primary' : 'gray'}
                pressed={themeVariant === 'production'}
                onClick={() => setThemeVariant('production')}
              >
                Prod (Amber)
              </Button>
            </ButtonGroup>

            <ButtonGroup>
              <Button
                size="sm"
                color={themeMode === 'light' ? 'primary' : 'gray'}
                pressed={themeMode === 'light'}
                onClick={() => setThemeMode('light')}
              >
                Light
              </Button>
              <Button
                size="sm"
                color={themeMode === 'dark' ? 'primary' : 'gray'}
                pressed={themeMode === 'dark'}
                onClick={() => setThemeMode('dark')}
              >
                Dark
              </Button>
            </ButtonGroup>

            <ButtonGroup>
              <Button
                size="sm"
                color={dir === 'ltr' ? 'primary' : 'gray'}
                pressed={dir === 'ltr'}
                onClick={() => setDir('ltr')}
              >
                LTR
              </Button>
              <Button
                size="sm"
                color={dir === 'rtl' ? 'primary' : 'gray'}
                pressed={dir === 'rtl'}
                onClick={() => setDir('rtl')}
              >
                RTL
              </Button>
            </ButtonGroup>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 md:px-6 lg:px-8">
        {/* 1. Interactive Toast Triggers — NOTIF-001 / NOTIF-002 / NOTIF-006 */}
        <Section
          heading="Toast Queue & Viewport — NOTIF-001 / NOTIF-002 / NOTIF-006"
          description={`Default auto-dismiss is ${DEFAULT_NOTIFICATION_DURATION}ms; hover pauses remaining timer; close button dismisses immediately with 300ms leave transition. Active toasts: ${toasts.length}.`}
          contained
        >
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                color="success"
                icon="o-check-circle"
                onClick={() =>
                  toast({
                    title: 'Saved successfully',
                    body: 'Record changes were written to client state.',
                    status: 'success',
                    duration: DEFAULT_NOTIFICATION_DURATION,
                  })
                }
              >
                Success (6s)
              </Button>
              <Button
                color="info"
                icon="o-information-circle"
                onClick={() =>
                  toast({
                    title: 'Sync in progress',
                    body: 'Preparing client-side export bundle.',
                    status: 'info',
                    duration: 4000,
                  })
                }
              >
                Info (4s)
              </Button>
              <Button
                color="warning"
                icon="o-exclamation-triangle"
                onClick={() =>
                  toast({
                    title: 'Rate limit approaching',
                    body: 'Wait a moment before sending another batch.',
                    status: 'warning',
                    duration: 5000,
                  })
                }
              >
                Warning (5s)
              </Button>
              <Button
                color="danger"
                icon="o-x-circle"
                onClick={() =>
                  toast({
                    title: 'Validation failed',
                    body: 'Please fix highlighted fields and try again.',
                    status: 'danger',
                    persistent: true,
                    actions: [
                      { id: 'retry', label: 'Retry', color: 'danger' },
                      { id: 'dismiss', label: 'Dismiss', color: 'gray', outlined: true },
                    ],
                  })
                }
              >
                Danger (Persistent + Actions)
              </Button>
              <Button
                color="gray"
                icon="o-bell"
                onClick={() =>
                  toast({
                    title: 'Neutral notification',
                    body: 'Custom icon with gray card chrome.',
                    status: 'gray',
                    icon: 'o-sparkles',
                  })
                }
              >
                Gray / Custom icon
              </Button>
              {toasts.length > 0 && (
                <Button color="gray" outlined onClick={clearAll}>
                  Clear all ({toasts.length})
                </Button>
              )}
            </div>

            <Grid columns={{ default: 1, md: 2 }}>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-fi-muted">
                  Viewport alignment (horizontal)
                </span>
                <ButtonGroup>
                  {alignments.map((a) => (
                    <Button
                      key={a}
                      size="sm"
                      color={alignment === a ? 'primary' : 'gray'}
                      pressed={alignment === a}
                      onClick={() => setAlignment(a)}
                    >
                      {a}
                    </Button>
                  ))}
                </ButtonGroup>
              </div>
              <div className="flex flex-col gap-2">
                <span className="text-xs font-medium text-fi-muted">
                  Viewport alignment (vertical)
                </span>
                <ButtonGroup>
                  {vAlignments.map((va) => (
                    <Button
                      key={va}
                      size="sm"
                      color={verticalAlignment === va ? 'primary' : 'gray'}
                      pressed={verticalAlignment === va}
                      onClick={() => setVerticalAlignment(va)}
                    >
                      {va}
                    </Button>
                  ))}
                </ButtonGroup>
              </div>
            </Grid>
          </div>
        </Section>

        {/* 2. Static Preview of All Status Cards — NOTIF-002 */}
        <Section
          heading="Notification Card Variants — NOTIF-002"
          description="Non-inline cards showing verified color-mix status tints, typography, icon sizing, body wrapping, date, and action rows."
          contained
        >
          <Grid columns={{ default: 1, md: 2, lg: 3 }}>
            <Notification
              title="Success"
              date="Just now"
              body="All records imported cleanly."
              status="success"
              closeButton
              onClose={() => {}}
            />
            <Notification
              title="Info"
              date="2 minutes ago"
              body="A newer version is ready to reload."
              status="info"
              actions={[{ id: 'reload', label: 'Reload', color: 'info' }]}
            />
            <Notification
              title="Warning"
              date="5 minutes ago"
              body="Your session expires soon."
              status="warning"
            />
            <Notification
              title="Danger"
              date="10 minutes ago"
              body="Could not reach the endpoint after 3 retries."
              status="danger"
              actions={[
                { id: 'retry', label: 'Retry', color: 'danger' },
                { id: 'logs', label: 'Details', color: 'gray', outlined: true },
              ]}
            />
            <Notification
              title="Neutral card"
              body="Default white/gray-900 card chrome without status tint."
              status="gray"
              icon="o-inbox"
            />
            <div className="rounded-xl border border-fi-border bg-fi-surface">
              <Notification
                inline
                title="Inline variant"
                date="Embedded"
                body="Strips card chrome for modals and page sections."
                status="info"
              />
            </div>
          </Grid>
        </Section>

        {/* 3. Database Notifications — NOTIF-003 & NOTIF-007 */}
        <Section
          heading="Database Notifications & Slide-Over Modal — NOTIF-003 / NOTIF-007"
          description="Bell trigger (also pinned in header) with unread count badge hidden at 0, slide-over modal with flush divided list, unread primary bar, mark read/unread, mark all read, clear all, and simple pagination."
          contained
        >
          <div className="flex flex-wrap items-center gap-3">
            <DatabaseNotificationsBell
              items={db.items}
              loading={db.loading}
              perPage={4}
              onMarkAsRead={db.markAsRead}
              onMarkAsUnread={db.markAsUnread}
              onMarkAllAsRead={db.markAllAsRead}
              onRemove={db.removeNotification}
              onClearAll={db.clearNotifications}
              trigger={({ unreadCount, onClick }) => (
                <Button color="primary" icon="o-bell" onClick={onClick}>
                  Open inbox ({unreadCount} unread)
                </Button>
              )}
            />
            <Button color="gray" icon="o-plus" onClick={fireDatabasePush}>
              Add unread notification
            </Button>
            {db.unreadCount > 0 && (
              <Button color="gray" outlined onClick={db.markAllAsRead}>
                Mark all read
              </Button>
            )}
            <Button color="gray" outlined onClick={() => db.setItems(SEED_DB_NOTIFICATIONS)}>
              Reset seed ({SEED_DB_NOTIFICATIONS.length})
            </Button>
          </div>
        </Section>

        {/* 4. NotificationMailbox & BroadcastNotification — NOTIF-004 / NOTIF-005 */}
        <Section
          heading="Mailbox Queue & Broadcast Contract — NOTIF-004 / NOTIF-005"
          description="Client-side transport helpers matching server contracts with zero invented backend or WebSocket server. Broadcast defaults to disabled feature flag matching the demo repo."
          contained
        >
          <Grid columns={{ default: 1, lg: 2 }}>
            <div className="flex flex-col gap-3 rounded-lg border border-fi-border bg-fi-body p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-fi-text">
                  NotificationMailbox (NOTIF-005)
                </h3>
                <Badge color={mailboxPendingCount > 0 ? 'warning' : 'gray'} size="sm">
                  {mailboxPendingCount} pending
                </Badge>
              </div>
              <p className="text-xs text-fi-muted">
                Push notifications into the batched queue, then drain them into the toast stack.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" color="gray" onClick={queueMailboxDemo}>
                  Push to mailbox
                </Button>
                <Button
                  size="sm"
                  color="primary"
                  disabled={mailboxPendingCount === 0}
                  onClick={drainMailboxDemo}
                >
                  Pull into toasts
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-3 rounded-lg border border-fi-border bg-fi-body p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-fi-text">
                  BroadcastNotification (NOTIF-004)
                </h3>
                <Badge color="gray" size="sm">
                  Flag default: false
                </Badge>
              </div>
              <p className="text-xs text-fi-muted">
                Exercises createBroadcastHandler() dedupe by notification id and optional DB refresh.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" color="info" icon="o-signal" onClick={() => fireBroadcastDemo()}>
                  Simulate broadcast event
                </Button>
                <Button
                  size="sm"
                  color="gray"
                  outlined
                  onClick={() => fireBroadcastDemo('bc-fixed-id')}
                >
                  Test dedupe (fixed id)
                </Button>
              </div>
            </div>
          </Grid>
        </Section>
      </main>
    </div>
  );
}

export function NotificationsGalleryPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  return (
    <NotificationProvider>
      <NotificationsGalleryInner onNavigate={onNavigate} />
    </NotificationProvider>
  );
}
