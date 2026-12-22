# AnimatedStatValue (Widgets)

StatsOverviewWidget + Stat — font-medium gray-500/400 with icon gray-400/500 gap-x-2; value text-3xl (30/36) font-semibold tracking-tight tabular-nums gray-950/white; description text-sm gray-500/400 flex gap-x-1, coloured variant --text +

- Docs: /docs/components/animated-stat-value
- Markdown: /ai/animated-stat-value.md
- Source: src/components/widgets/StatsOverviewWidget.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add animated-stat-value
```

```tsx
import { AnimatedStatValue } from 'filament-ui-react/components/widgets/animated-stat-value';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| value * | `ReactNode` | — |
