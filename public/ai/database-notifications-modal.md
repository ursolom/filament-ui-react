# DatabaseNotificationsModal (Notifications)

DatabaseNotificationsModal & DatabaseNotificationsBell — badge + link header actions), sticky header, flush list content (p-0), pagination footer slot (pt-6, simplePaginate 50), window autofocus;

- Docs: /docs/components/database-notifications-modal
- Markdown: /ai/database-notifications-modal.md
- Source: src/components/notifications/DatabaseNotificationsModal.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add database-notifications-modal
```

```tsx
import { DatabaseNotificationsModal } from 'filament-ui-react/components/notifications/database-notifications-modal';
```

Styles: import tokens + the notifications sheet once (see /llms.txt).

## Backend wiring

Toast via useNotifications() inside <NotificationProvider>; database notifications take items + onMarkRead-style callbacks from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| open * | `boolean` | — |
| onClose * | `() => void` | — |
| items * | `readonly DatabaseNotificationRecord[]` | — |
| loading | `boolean` | false |
| paginated | `boolean` | true |
| perPage | `number` | 50 |
| onMarkAsRead | `(id: string) => void` | — |
| onMarkAsUnread | `(id: string) => void` | — |
| onMarkAllAsRead | `() => void` | — |
| onRemove | `(id: string) => void` | — |
| onClearAll | `() => void` | — |
| heading | `string` | 'Notifications' |
