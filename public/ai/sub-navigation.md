# SubNavigation (Navigation)

Sub Navigation navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).

- Docs: /docs/components/sub-navigation
- Markdown: /ai/sub-navigation.md
- Source: src/components/navigation/SubNavigation.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add sub-navigation
```

```tsx
import { SubNavigation } from 'filament-ui-react/components/navigation/sub-navigation';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| groups | `NavigationGroupDef[]` | — |
| items | `NavigationItemDef[]` | — |
| position | `SubNavigationPosition` | 'start' |
| currentUrl | `string` | — |
| ariaLabel | `string` | 'Sub-navigation' |
| className | `string` | '' |
| variant | `'auto' \| 'desktop' \| 'mobile'` | 'auto' |
| onNavigate | `(item: NavigationItemDef, event: MouseEvent) => void` | — |
