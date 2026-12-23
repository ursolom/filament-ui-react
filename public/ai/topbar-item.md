# TopbarItem (Navigation)

Topbar + TopbarItem — resources/css/components/topbar.css. nav.fi-topbar[aria-label=Topbar] inside sticky.fi-topbar-ctn ├─ TOPBAR_START hook ├─ [navigation] open (bars-3) / close (x-mark) icon-buttons, lg

- Docs: /docs/components/topbar-item
- Markdown: /ai/topbar-item.md
- Source: src/components/navigation/Topbar.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add topbar-item
```

```tsx
import { TopbarItem } from 'filament-ui-react/components/navigation/topbar-item';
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
| onNavigate | `(item: NavigationItemDef, event: MouseEvent) => void` | — |
