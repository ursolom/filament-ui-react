# BreadcrumbsUsage (Navigation)

Breadcrumbs Usage navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).

- Docs: /docs/components/breadcrumbs-usage
- Markdown: /ai/breadcrumbs-usage.md
- Source: src/components/navigation/BreadcrumbsUsage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add breadcrumbs-usage
```

```tsx
import { BreadcrumbsUsage } from 'filament-ui-react/components/navigation/breadcrumbs-usage';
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
| enabled | `boolean` | — |
| items | `readonly BreadcrumbItem[]` | — |
| ariaLabel | `string` | — |
| className | `string` | — |
| onNavigate | `(item: BreadcrumbItem, event: MouseEvent<HTMLAnchorElement>) => void` | — |
