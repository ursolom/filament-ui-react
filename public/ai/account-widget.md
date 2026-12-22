# AccountWidget (Widgets)

Account Widget dashboard widget from the Filament widgets system.

- Docs: /docs/components/account-widget
- Markdown: /ai/account-widget.md
- Source: src/components/widgets/AccountWidget.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add account-widget
```

```tsx
import { AccountWidget } from 'filament-ui-react/components/widgets/account-widget';
```

Styles: import tokens + the widgets sheet once (see /llms.txt).

## Backend wiring

Presentational: pass computed data (stats/chart series) from your API; onPoll/onFilterChange hooks refetch.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| columnSpan | `ColumnSpan` | 1 |
| columnStart | `ColumnStart` | — |
| sort | `number` | ACCOUNT_WIDGET_SORT |
| lazy | `boolean` | false |
| isLoading | `boolean` | — |
| canView | `boolean` | — |
| pollingInterval | `boolean \| number` | — |
| onPoll | `() => void` | — |
| className | `string` | — |
| user | `AccountWidgetUser \| null` | — |
| heading | `ReactNode` | — |
| subline | `ReactNode` | — |
| onLogout | `() => void` | — |
| logoutLabel | `ReactNode` | 'Sign out' |
| actions | `ReactNode` | — |
