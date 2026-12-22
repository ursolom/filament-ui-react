'use client';

/** Live examples for notifications, adapted from the former gallery. */
import { useState } from 'react';
import {
  DatabaseNotificationItem,
  DatabaseNotificationsBell,
  DatabaseNotificationsModal,
  Notification,
  NotificationProvider,
  ToastViewport,
  useNotifications,
  type DatabaseNotificationRecord,
} from '../../components/notifications';
import { Badge, Button } from '../../components/primitives';
import { ex, type ExampleRegistry } from './types';

const wrap = { width: '100%', maxWidth: '36rem' } as const;
const minutesAgo = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const RECORDS: DatabaseNotificationRecord[] = [
  {
    id: 'db-1', readAt: null, createdAt: minutesAgo(4),
    data: {
      title: 'Order #1042 shipped',
      body: 'Carrier scanned the package at the Amsterdam hub.',
      status: 'success',
      actions: [{ id: 'view', label: 'View order', color: 'primary', close: false }],
    },
  },
  {
    id: 'db-2', readAt: null, createdAt: minutesAgo(22),
    data: { title: 'Low inventory alert', body: 'Tokens Kit is down to 3 units.', status: 'warning' },
  },
  {
    id: 'db-3', readAt: minutesAgo(180), createdAt: minutesAgo(240),
    data: { title: 'Weekly digest ready', body: 'Your revenue summary PDF is available.', status: 'info' },
  },
];

function ToastButtons() {
  const { toast } = useNotifications();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
      <Button color="success" onClick={() => toast({ title: 'Saved', body: 'Your changes are live.', status: 'success' })}>
        Success toast
      </Button>
      <Button color="warning" onClick={() => toast({ title: 'Storage almost full', status: 'warning' })}>
        Warning toast
      </Button>
      <Button color="danger" onClick={() => toast({ title: 'Import failed', body: '3 rows could not be imported.', status: 'danger' })}>
        Danger toast
      </Button>
    </div>
  );
}

export const NOTIFICATIONS_EXAMPLES: ExampleRegistry = {
  'database-notification-item': ex(
    () => {
      const [record, setRecord] = useState(RECORDS[0]);
      return (
        <div style={wrap}>
          <DatabaseNotificationItem
            record={record}
            onMarkAsRead={() => setRecord({ ...record, readAt: new Date().toISOString() })}
            onMarkAsUnread={() => setRecord({ ...record, readAt: null })}
          />
        </div>
      );
    },
    `import { DatabaseNotificationItem }\n  from 'filament-ui-react/components/notifications';\n\n<DatabaseNotificationItem record={record}\n  onMarkAsRead={() => markAsRead(record.id)} />`,
  ),
  'database-notifications-bell': ex(
    () => {
      const [items, setItems] = useState(RECORDS);
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <DatabaseNotificationsBell
            items={items}
            onMarkAllAsRead={() =>
              setItems(items.map((i) => ({ ...i, readAt: i.readAt ?? new Date().toISOString() })))}
            onClearAll={() => setItems([])}
          />
          <Badge color="gray">{items.filter((i) => !i.readAt).length} unread</Badge>
          {items.length === 0 ? (
            <Button size="sm" color="gray" onClick={() => setItems(RECORDS)}>Reset</Button>
          ) : null}
        </div>
      );
    },
    `import { DatabaseNotificationsBell }\n  from 'filament-ui-react/components/notifications';\n\n<DatabaseNotificationsBell items={notifications}\n  onMarkAllAsRead={markAllAsRead} onClearAll={clearAll} />`,
  ),
  'database-notifications-modal': ex(
    () => {
      const [open, setOpen] = useState(false);
      const [items, setItems] = useState(RECORDS);
      return (
        <>
          <Button color="gray" icon="o-bell" onClick={() => setOpen(true)}>
            Open notifications
          </Button>
          <DatabaseNotificationsModal
            open={open}
            onClose={() => setOpen(false)}
            items={items}
            onMarkAllAsRead={() =>
              setItems(items.map((i) => ({ ...i, readAt: i.readAt ?? new Date().toISOString() })))}
            onClearAll={() => setItems([])}
          />
        </>
      );
    },
    `import { DatabaseNotificationsModal }\n  from 'filament-ui-react/components/notifications';\n\n<DatabaseNotificationsModal open={open} onClose={close}\n  items={notifications} onMarkAllAsRead={markAllAsRead} />`,
  ),
  notification: ex(
    () => {
      const [visible, setVisible] = useState(true);
      if (!visible) {
        return <Button size="sm" color="gray" onClick={() => setVisible(true)}>Show notification again</Button>;
      }
      return (
        <div style={wrap}>
          <Notification
            title="Order #1042 shipped"
            body="Carrier scanned the package at the Amsterdam hub."
            status="success"
            closeButton
            onClose={() => setVisible(false)}
          />
        </div>
      );
    },
    `import { Notification } from 'filament-ui-react/components/notifications';\n\n<Notification title="Order #1042 shipped" status="success"\n  body="Carrier scanned the package." closeButton onClose={dismiss} />`,
    {
      demo: () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', ...wrap }}>
          <Notification title="Saved" status="success" inline />
          <Notification title="Storage almost full" status="warning" inline />
          <Notification title="Import failed" body="3 rows could not be imported." status="danger" inline />
          <Notification title="Weekly digest ready" status="info" inline />
        </div>
      ),
      code: `<Notification title="Saved" status="success" inline />\n<Notification title="Import failed" status="danger" inline />`,
    },
  ),
  'notification-provider': ex(
    () => (
      <NotificationProvider>
        <ToastButtons />
      </NotificationProvider>
    ),
    `import { NotificationProvider, useNotifications }\n  from 'filament-ui-react/components/notifications';\n\nfunction SaveButton() {\n  const { toast } = useNotifications();\n  return <Button onClick={() => toast({ title: 'Saved', status: 'success' })}>\n    Save\n  </Button>;\n}\n\n<NotificationProvider><SaveButton /></NotificationProvider>`,
  ),
  'toast-viewport': ex(
    () => (
      <NotificationProvider>
        <div style={wrap}>
          <p style={{ marginTop: 0 }}>
            ToastViewport is rendered by NotificationProvider at the configured
            alignment; dispatch a toast to see it appear in the corner.
          </p>
          <ToastButtons />
          <ToastViewport alignment="end" verticalAlignment="end" />
        </div>
      </NotificationProvider>
    ),
    `import { NotificationProvider, ToastViewport }\n  from 'filament-ui-react/components/notifications';\n\n<NotificationProvider>\n  {children}\n  <ToastViewport alignment="end" verticalAlignment="end" />\n</NotificationProvider>`,
  ),
};
