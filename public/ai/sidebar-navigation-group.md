# SidebarNavigationGroup (Navigation)

Labelled, optionally collapsible section with optional group icon/badge/); collapsed hides items and rotates the chevron . Collapsed state is remembered per group — says persistence is

- Docs: /docs/components/sidebar-navigation-group
- Markdown: /ai/sidebar-navigation-group.md
- Source: src/components/navigation/SidebarNavigationGroup.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add sidebar-navigation-group
```

```tsx
import { SidebarNavigationGroup } from 'filament-ui-react/components/navigation/sidebar-navigation-group';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id | `string` | — |
| label | `string` | — |
| icon | `IconName` | — |
| badge | `NavigationBadge` | — |
| badgeColor | `NavigationColor` | — |
| collapsible | `boolean` | — |
| defaultCollapsed | `boolean` | — |
| sort | `number` | — |
| visible | `NavigationVisibility` | — |
| items * | `NavigationItemDef[]` | — |
| currentUrl | `string` | — |
| activeHref | `string` | — |
| sidebarCollapsed | `boolean` | — |
| collapsed | `boolean` | — |
| onCollapsedChange | `(collapsed: boolean) => void` | — |
| persistCollapsed | `boolean` | — |
| onNavigate | `(item: NavigationItemDef, event: MouseEvent) => void` | — |
