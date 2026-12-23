# NotificationProvider (Notifications)

Notification Provider from the Filament notifications system (toasts and database notifications).

- Docs: /docs/components/notification-provider
- Markdown: /ai/notification-provider.md
- Source: src/components/notifications/NotificationProvider.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add notification-provider
```

```tsx
import { NotificationProvider } from 'filament-ui-react/components/notifications/notification-provider';
```

Styles: import tokens + the notifications sheet once (see /llms.txt).

## Backend wiring

Toast via useNotifications() inside <NotificationProvider>; database notifications take items + onMarkRead-style callbacks from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| defaultAlignment | `NotificationAlignment` | 'right' |
| defaultVerticalAlignment | `NotificationVerticalAlignment` | 'start' |
| mailbox | `NotificationMailbox` | defaultNotificationMailbox |
| children * | `ReactNode` | — |
