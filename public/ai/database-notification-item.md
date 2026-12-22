# DatabaseNotificationItem (Notifications)

Database Notification Item from the Filament notifications system (toasts and database notifications).

- Docs: /docs/components/database-notification-item
- Markdown: /ai/database-notification-item.md
- Source: src/components/notifications/DatabaseNotification.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add database-notification-item
```

```tsx
import { DatabaseNotificationItem } from 'filament-ui-react/components/notifications/database-notification-item';
```

Styles: import tokens + the notifications sheet once (see /llms.txt).

## Backend wiring

Toast via useNotifications() inside <NotificationProvider>; database notifications take items + onMarkRead-style callbacks from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| record * | `DatabaseNotificationRecord` | — |
| onMarkAsRead | `(id: string) => void` | — |
| onMarkAsUnread | `(id: string) => void` | — |
| onRemove | `(id: string) => void` | — |
