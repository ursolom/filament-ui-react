# StatsOverviewWidget (Widgets)

Stats overview widget: columnSpan 'full' by default, optional heading/description above the inner stat grid.

- Docs: /docs/components/stats-overview-widget
- Markdown: /ai/stats-overview-widget.md
- Source: src/components/widgets/StatsOverviewWidget.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add stats-overview-widget
```

```tsx
import { StatsOverviewWidget } from 'filament-ui-react/components/widgets/stats-overview-widget';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| columnSpan | `ColumnSpan` | 'full' |
| columnStart | `ColumnStart` | — |
| sort | `number` | — |
| lazy | `boolean` | — |
| isLoading | `boolean` | — |
| canView | `boolean` | — |
| pollingInterval | `boolean \| number` | — |
| onPoll | `() => void` | — |
| className | `string` | — |
| children | `ReactNode` | — |
| stats * | `StatDef[]` | — |
| heading | `ReactNode` | — |
| description | `ReactNode` | — |
| columns | `ColumnsConfig` | — |
