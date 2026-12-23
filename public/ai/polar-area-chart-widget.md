# PolarAreaChartWidget (Widgets)

ChartWidget (base) + typed subclasses —..012 specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing only getType. React guidance : `<ChartWidget type=…>`; typed wrappers below keep the subclass names available for parity.

- Docs: /docs/components/polar-area-chart-widget
- Markdown: /ai/polar-area-chart-widget.md
- Source: src/components/widgets/ChartWidget.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add polar-area-chart-widget
```

```tsx
import { PolarAreaChartWidget } from 'filament-ui-react/components/widgets/polar-area-chart-widget';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| columnSpan | `ColumnSpan` | — |
| columnStart | `ColumnStart` | — |
| sort | `number` | — |
| lazy | `boolean` | — |
| isLoading | `boolean` | — |
| canView | `boolean` | — |
| pollingInterval | `boolean \| number` | — |
| onPoll | `() => void` | — |
| className | `string` | — |
| children | `ReactNode` | — |
| data * | `ChartData` | — |
| options | `ChartOptions` | — |
| heading | `ReactNode` | — |
| description | `ReactNode` | — |
| color | `FilamentColor` | — |
| maxHeight | `string` | — |
| isCollapsible | `boolean` | — |
| collapsed | `boolean` | — |
| defaultCollapsed | `boolean` | — |
| onCollapsedChange | `(collapsed: boolean) => void` | — |
| filters | `ChartFilterOption[]` | — |
| filterValue | `string` | — |
| onFilterChange | `(value: string) => void` | — |
| filterLabel | `string` | — |
| filtersForm | `ReactNode` | — |
| hasDeferredFilters | `boolean` | — |
| onFiltersApply | `() => void` | — |
| onFiltersReset | `() => void` | — |
| emptyState | `ChartEmptyState` | — |
| assistiveContent | `ReactNode` | — |
| onDataPointClick | `(info: { datasetIndex: number; index: number; label?: string; value: number \| ChartPoint; }) => void` | — |
