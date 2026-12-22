# PanelBreadcrumbs (Navigation)

Panel Breadcrumbs navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).

- Docs: /docs/components/panel-breadcrumbs
- Markdown: /ai/panel-breadcrumbs.md
- Source: src/components/navigation/BreadcrumbsUsage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add panel-breadcrumbs
```

```tsx
import { PanelBreadcrumbs } from 'filament-ui-react/components/navigation/panel-breadcrumbs';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| panelLabel | `string` | — |
| panelHref | `string` | — |
| clusterLabel | `string` | — |
| clusterHref | `string` | — |
| resourceLabel | `string` | — |
| resourceHref | `string` | — |
| recordTitle | `string` | — |
| recordHref | `string` | — |
| pageLabel | `string` | — |
| enabled | `boolean` | true |
| items | `readonly BreadcrumbItem[]` | — |
| ariaLabel | `string` | — |
| className | `string` | — |
| onNavigate | `(item: BreadcrumbItem, event: MouseEvent<HTMLAnchorElement>) => void` | — |
