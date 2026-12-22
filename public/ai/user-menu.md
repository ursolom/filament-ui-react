# UserMenu (Navigation)

User Menu navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).

- Docs: /docs/components/user-menu
- Markdown: /ai/user-menu.md
- Source: src/components/navigation/UserMenu.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add user-menu
```

```tsx
import { UserMenu } from 'filament-ui-react/components/navigation/user-menu';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| user * | `NavigationUserDef` | — |
| items | `MenuItemDef[]` | [] |
| profileHref | `string` | — |
| onProfile | `() => void` | — |
| profileLabel | `string` | — |
| onLogout | `() => void` | — |
| logoutLabel | `string` | 'Log out' |
| themeSwitcher | `ReactNode` | — |
| variant | `'topbar' \| 'sidebar'` | 'topbar' |
| collapsed | `boolean` | false |
| placement | `DropdownPlacement` | — |
| className | `string` | '' |
