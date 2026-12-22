# MenuItemList (Navigation)

Shared by UserMenu (userMenuItems) and TenantMenu (tenantMenuItems): label, icon, url, color, badge, visibility,). Dropdown chrome is the support Dropdown primitive;

- Docs: /docs/components/menu-item-list
- Markdown: /ai/menu-item-list.md
- Source: src/components/navigation/MenuItems.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add menu-item-list
```

```tsx
import { MenuItemList } from 'filament-ui-react/components/navigation/menu-item-list';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| items * | `readonly MenuItemDef[]` | — |
| bare | `boolean` | false |
