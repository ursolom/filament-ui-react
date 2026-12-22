# PanelShell (Panels)

Current panel config, or null outside a PanelProvider/PanelShell.

- Docs: /docs/components/panel-shell
- Markdown: /ai/panel-shell.md
- Source: src/components/panels/Panel.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add panel-shell
```

```tsx
import { PanelShell } from 'filament-ui-react/components/panels/panel-shell';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| config * | `PanelConfig` | — |
| children | `ReactNode` | — |
| sidebar | `ReactNode` | — |
| topbar | `ReactNode` | — |
| sidebarCollapsed | `boolean` | false |
| authenticated | `boolean` | true |
| onUnauthenticated | `() => void` | — |
| tenantRequired | `boolean` | false |
| onTenantRequired | `() => void` | — |
| className | `string` | '' |
