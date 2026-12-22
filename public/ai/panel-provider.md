# PanelProvider (Panels)

Current panel config, or null outside a PanelProvider/PanelShell.

- Docs: /docs/components/panel-provider
- Markdown: /ai/panel-provider.md
- Source: src/components/panels/Panel.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add panel-provider
```

```tsx
import { PanelProvider } from 'filament-ui-react/components/panels/panel-provider';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| config * | `PanelConfig` | — |
| children | `ReactNode` | — |
