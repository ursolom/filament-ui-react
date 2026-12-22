# DatabaseNotificationsBell (Notifications)

DatabaseNotificationsModal & DatabaseNotificationsBell — badge + link header actions), sticky header, flush list content (p-0), pagination footer slot (pt-6, simplePaginate 50), window autofocus;

- Docs: /docs/components/database-notifications-bell
- Markdown: /ai/database-notifications-bell.md
- Source: src/components/notifications/DatabaseNotificationsModal.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add database-notifications-bell
```

```tsx
import { DatabaseNotificationsBell } from 'filament-ui-react/components/notifications/database-notifications-bell';
```

Styles: import tokens + the notifications sheet once (see /llms.txt).

## Backend wiring

Toast via useNotifications() inside <NotificationProvider>; database notifications take items + onMarkRead-style callbacks from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| items * | `readonly DatabaseNotificationRecord[]` | — |
| loading | `boolean` | — |
| paginated | `boolean` | — |
| perPage | `number` | — |
| onMarkAsRead | `(id: string) => void` | — |
| onMarkAsUnread | `(id: string) => void` | — |
| onMarkAllAsRead | `() => void` | — |
| onRemove | `(id: string) => void` | — |
| onClearAll | `() => void` | — |
| heading | `string` | — |
| trigger | `(props: { unreadCount: number; onClick: () => void }) => ReactNode` | — |
| label | `string` | 'Open notifications' |
