# Sidebar (Navigation)

Sidebar navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).

- Docs: /docs/components/sidebar
- Markdown: /ai/sidebar.md
- Source: src/components/navigation/Sidebar.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add sidebar
```

```tsx
import { Sidebar } from 'filament-ui-react/components/navigation/sidebar';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| groups | `NavigationGroupDef[]` | — |
| items | `NavigationItemDef[]` | — |
| groupOrder | `readonly string[]` | — |
| groupDefs | `readonly Omit<NavigationGroupDef, 'items'>[]` | — |
| currentUrl | `string` | — |
| collapsed | `boolean` | false |
| onCollapsedChange | `(collapsed: boolean) => void` | — |
| collapsibleOnDesktop | `boolean` | — |
| mobileOpen | `boolean` | — |
| onMobileClose | `() => void` | — |
| logo | `ReactNode` | — |
| hasTopbar | `boolean` | false |
| collapsibleNavigationGroups | `boolean` | — |
| header | `ReactNode` | — |
| footer | `ReactNode` | — |
| ariaLabel | `string` | 'Navigation' |
| id | `string` | — |
| className | `string` | '' |
| onNavigate | `(item: NavigationItemDef, event: MouseEvent) => void` | — |
