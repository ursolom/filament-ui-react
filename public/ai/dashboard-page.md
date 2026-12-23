# DashboardPage (Panels)

Dashboard Page panel surface from the Filament panel system (pages, shell and record screens).

- Docs: /docs/components/dashboard-page
- Markdown: /ai/dashboard-page.md
- Source: src/components/panels/DashboardPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add dashboard-page
```

```tsx
import { DashboardPage } from 'filament-ui-react/components/panels/dashboard-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| widgets | `ReactNode` | — |
| headerWidgets | `ReactNode` | — |
| footerWidgets | `ReactNode` | — |
| columns | `number` | — |
| headerWidgetsColumns | `number` | — |
| footerWidgetsColumns | `number` | — |
| navigation | `PageNavigationConfig` | — |
| children | `ReactNode` | — |
