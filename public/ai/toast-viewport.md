# ToastViewport (Notifications)

Toast Viewport from the Filament notifications system (toasts and database notifications).

- Docs: /docs/components/toast-viewport
- Markdown: /ai/toast-viewport.md
- Source: src/components/notifications/NotificationProvider.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add toast-viewport
```

```tsx
import { ToastViewport } from 'filament-ui-react/components/notifications/toast-viewport';
```

Styles: import tokens + the notifications sheet once (see /llms.txt).

## Backend wiring

Toast via useNotifications() inside <NotificationProvider>; database notifications take items + onMarkRead-style callbacks from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| alignment | `NotificationAlignment` | — |
| verticalAlignment | `NotificationVerticalAlignment` | — |
