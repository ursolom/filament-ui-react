# Topbar (Navigation)

Topbar + TopbarItem — resources/css/components/topbar.css. nav.fi-topbar[aria-label=Topbar] inside sticky.fi-topbar-ctn ├─ TOPBAR_START hook ├─ [navigation] open (bars-3) / close (x-mark) icon-buttons, lg

- Docs: /docs/components/topbar
- Markdown: /ai/topbar.md
- Source: src/components/navigation/Topbar.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add topbar
```

```tsx
import { Topbar } from 'filament-ui-react/components/navigation/topbar';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| onSidebarToggle | `() => void` | — |
| mobileSidebarOpen | `boolean` | false |
| onSidebarClose | `() => void` | — |
| sidebarCollapsed | `boolean` | false |
| onSidebarCollapsedChange | `(collapsed: boolean) => void` | — |
| collapsibleOnDesktop | `boolean` | — |
| fullyCollapsibleOnDesktop | `boolean` | false |
| hasNavigation | `boolean` | true |
| topNavigation | `boolean` | — |
| logo | `ReactNode` | — |
| breadcrumbs | `ReactNode` | — |
| items | `NavigationItemDef[]` | — |
| groups | `NavigationGroupDef[]` | — |
| currentUrl | `string` | — |
| search | `ReactNode` | — |
| notifications | `ReactNode` | — |
| tenantMenu | `ReactNode` | — |
| userMenu | `ReactNode` | — |
| startSlot | `ReactNode` | — |
| endSlot | `ReactNode` | — |
| children | `ReactNode` | — |
| sticky | `boolean` | true |
| className | `string` | '' |
| onNavigate | `(item: NavigationItemDef, event: MouseEvent) => void` | — |
