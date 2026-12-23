# SidebarNavigationItem (Navigation)

Sidebar Navigation Item navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).

- Docs: /docs/components/sidebar-navigation-item
- Markdown: /ai/sidebar-navigation-item.md
- Source: src/components/navigation/SidebarNavigationItem.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add sidebar-navigation-item
```

```tsx
import { SidebarNavigationItem } from 'filament-ui-react/components/navigation/sidebar-navigation-item';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id | `string` | — |
| label * | `string` | — |
| icon | `IconName` | — |
| activeIcon | `IconName` | — |
| href | `string` | — |
| onClick | `() => void` | — |
| badge | `NavigationBadge` | — |
| badgeColor | `NavigationColor` | — |
| badgeTooltip | `string` | — |
| childItems | `NavigationItemDef[]` | — |
| openUrlInNewTab | `boolean` | — |
| sort | `number` | — |
| group | `string` | — |
| parentItem | `string` | — |
| visible | `NavigationVisibility` | — |
| active | `NavigationActiveState` | — |
| disabled | `boolean` | — |
| currentUrl | `string` | — |
| activeHref | `string` | — |
| sidebarCollapsed | `boolean` | — |
| depth | `number` | — |
| grouped | `boolean` | — |
| subGrouped | `boolean` | — |
| first | `boolean` | — |
| last | `boolean` | — |
| hideIcon | `boolean` | — |
| onNavigate | `(item: NavigationItemDef, event: MouseEvent) => void` | — |
