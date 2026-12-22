# WidgetGrid (Widgets)

Dashboard widget grid): `.fi-wi` gap-6 grid; registry form sorts/filters/wraps definitions, children form trusts host composition.

- Docs: /docs/components/widgets-widget-grid
- Markdown: /ai/widgets-widget-grid.md
- Source: src/components/widgets/Widget.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add widgets-widget-grid
```

```tsx
import { WidgetGrid } from 'filament-ui-react/components/widgets/widgets-widget-grid';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| columns | `ColumnsConfig` | — |
| widgets | `WidgetDefinition[]` | — |
| children | `ReactNode` | — |
| className | `string` | '' |
