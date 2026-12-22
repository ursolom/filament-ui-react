# WidgetGrid (Panels)

Widget grid slot wrapper getColumns; columns config).

- Docs: /docs/components/panels-widget-grid
- Markdown: /ai/panels-widget-grid.md
- Source: src/components/panels/Page.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add panels-widget-grid
```

```tsx
import { WidgetGrid } from 'filament-ui-react/components/panels/panels-widget-grid';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| columns | `ColumnsConfig` | — |
| widgets | `WidgetDefinition[]` | — |
| children | `ReactNode` | — |
| className | `string` | '' |
