# Notification (Notifications)

Notification (flash toast card) — dark gray-900/white-10.

- Docs: /docs/components/notification
- Markdown: /ai/notification.md
- Source: src/components/notifications/Notification.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add notification
```

```tsx
import { Notification } from 'filament-ui-react/components/notifications/notification';
```

Styles: import tokens + the notifications sheet once (see /llms.txt).

## Backend wiring

Toast via useNotifications() inside <NotificationProvider>; database notifications take items + onMarkRead-style callbacks from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| title | `ReactNode` | — |
| body | `ReactNode` | — |
| date | `ReactNode` | — |
| status | `NotificationStatus` | — |
| icon | `IconName` | — |
| iconColor | `FilamentColor` | — |
| inline | `boolean` | false |
| closeButton | `boolean` | !inline |
| onClose | `() => void` | — |
| actions | `readonly NotificationAction[]` | — |
| footer | `ReactNode` | — |
| onMouseEnter | `() => void` | — |
| onMouseLeave | `() => void` | — |
| onFocus | `() => void` | — |
| onBlur | `() => void` | — |
| closeLabel | `string` | 'Close notification' |
| transitionClassName | `string` | '' |
| progressMs | `number \| null` | — |
| className | `string` | '' |
