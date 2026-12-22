# TenantMenu (Navigation)

Tenant Menu navigation surface from the Filament panel chrome (sidebar, topbar, menus and search).

- Docs: /docs/components/tenant-menu
- Markdown: /ai/tenant-menu.md
- Source: src/components/navigation/TenantMenu.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add tenant-menu
```

```tsx
import { TenantMenu } from 'filament-ui-react/components/navigation/tenant-menu';
```

Styles: import tokens + the navigation sheet once (see /llms.txt).

## Backend wiring

Presentational shell pieces driven by config objects (items, user, tenant); GlobalSearch takes onSearch(query) returning results from your API.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| current * | `TenantDef` | — |
| tenants * | `TenantDef[]` | — |
| onSwitch | `(tenant: TenantDef) => void` | — |
| currentTenantLabel | `string` | — |
| profileHref | `string` | — |
| onProfile | `() => void` | — |
| profileLabel | `string` | — |
| billingHref | `string` | — |
| onBilling | `() => void` | — |
| billingLabel | `string` | 'Billing' |
| registerHref | `string` | — |
| onRegister | `() => void` | — |
| registerLabel | `string` | 'Register tenant' |
| items | `MenuItemDef[]` | [] |
| billing | `ReactNode` | — |
| searchable | `boolean` | — |
| variant | `'topbar' \| 'sidebar'` | 'topbar' |
| collapsed | `boolean` | false |
| placement | `DropdownPlacement` | 'bottom-start' |
| className | `string` | '' |
