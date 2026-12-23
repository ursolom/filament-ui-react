# FilamentInfoWidget (Widgets)

Filament version + links (docs/GitHub), panels package, $sort=-2, kept for demo parity . https://filamentphp.com, version line under it, links Documentation (filamentphp.com/docs, Heroicon::BookOpen) and GitHub

- Docs: /docs/components/filament-info-widget
- Markdown: /ai/filament-info-widget.md
- Source: src/components/widgets/FilamentInfoWidget.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add filament-info-widget
```

```tsx
import { FilamentInfoWidget } from 'filament-ui-react/components/widgets/filament-info-widget';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| columnSpan | `ColumnSpan` | 1 |
| columnStart | `ColumnStart` | — |
| sort | `number` | FILAMENT_INFO_WIDGET_SORT |
| lazy | `boolean` | false |
| isLoading | `boolean` | — |
| canView | `boolean` | — |
| pollingInterval | `boolean \| number` | — |
| onPoll | `() => void` | — |
| className | `string` | — |
| version | `string` | — |
| heading | `ReactNode` | 'filament' |
| links | `FilamentInfoLink[]` | DEFAULT_LINKS |
