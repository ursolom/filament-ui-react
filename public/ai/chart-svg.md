# ChartSvg (Widgets)

ChartSvg — client-side SVG renderer for..012. The original is Chart.js-backed/), but the spec does not pin a Chart.js version and its JS-renderer option defaults / type-specific

- Docs: /docs/components/chart-svg
- Markdown: /ai/chart-svg.md
- Source: src/components/widgets/ChartSvg.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add chart-svg
```

```tsx
import { ChartSvg } from 'filament-ui-react/components/widgets/chart-svg';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| type * | `ChartType` | — |
| data * | `ChartData` | — |
| options | `ChartOptions` | — |
| color | `FilamentColor` | 'primary' |
| onDataPointClick | `(info: { datasetIndex: number; index: number; label?: string; value: number \| ChartPoint; }) => void` | — |
