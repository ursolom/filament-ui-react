# Stat (Widgets)

StatsOverviewWidget + Stat — font-medium gray-500/400 with icon gray-400/500 gap-x-2; value text-3xl (30/36) font-semibold tracking-tight tabular-nums gray-950/white; description text-sm gray-500/400 flex gap-x-1, coloured variant --text +

- Docs: /docs/components/stat
- Markdown: /ai/stat.md
- Source: src/components/widgets/StatsOverviewWidget.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add stat
```

```tsx
import { Stat } from 'filament-ui-react/components/widgets/stat';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| label * | `ReactNode` | — |
| value * | `ReactNode` | — |
| icon | `IconName` | — |
| description | `ReactNode` | — |
| descriptionIcon | `IconName` | — |
| descriptionIconPosition | `'before' \| 'after'` | 'before' |
| color | `FilamentColor` | — |
| chart | `number[]` | — |
| chartColor | `FilamentColor` | — |
| href | `string` | — |
| openUrlInNewTab | `boolean` | false |
| onClick | `() => void` | — |
| placeholder | `boolean` | false |
| className | `string` | '' |
