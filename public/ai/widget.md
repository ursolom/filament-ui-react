# Widget (Widgets)

Base widget wrapper): applies grid span/start, omits when canView is false, swaps in a same-span lazy placeholder while loading, and drives polling. Concrete widgets render their own card chrome inside.

- Docs: /docs/components/widget
- Markdown: /ai/widget.md
- Source: src/components/widgets/Widget.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add widget
```

```tsx
import { Widget } from 'filament-ui-react/components/widgets/widget';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| columnSpan | `ColumnSpan` | 1 |
| columnStart | `ColumnStart` | — |
| sort | `number` | — |
| lazy | `boolean` | false |
| isLoading | `boolean` | false |
| canView | `boolean` | true |
| pollingInterval | `boolean \| number` | — |
| onPoll | `() => void` | — |
| className | `string` | '' |
| children | `ReactNode` | — |
