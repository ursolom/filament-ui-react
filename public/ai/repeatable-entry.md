# RepeatableEntry (Infolists)

Repeatable Entry read-only infolist entry for view pages, composed inside an Infolist schema.

- Docs: /docs/components/repeatable-entry
- Markdown: /ai/repeatable-entry.md
- Source: src/components/infolists/RepeatableEntry.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add repeatable-entry
```

```tsx
import { RepeatableEntry } from 'filament-ui-react/components/infolists/repeatable-entry';
```

Styles: import tokens + the infolists sheet once (see /llms.txt).

## Backend wiring

Read-only: pass the record/entry values from your API; compose with schema layouts.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| aboveLabel | `ReactNode` | — |
| belowLabel | `ReactNode` | — |
| beforeLabel | `ReactNode` | — |
| afterLabel | `ReactNode` | — |
| aboveContent | `ReactNode` | — |
| belowContent | `ReactNode` | — |
| beforeContent | `ReactNode` | — |
| afterContent | `ReactNode` | — |
| id | `string` | — |
| name | `string` | — |
| label | `ReactNode` | — |
| hiddenLabel | `boolean` | — |
| disableLabel | `boolean` | — |
| inlineLabel | `boolean` | — |
| placeholder | `ReactNode` | — |
| helperText | `ReactNode` | — |
| hint | `ReactNode` | — |
| hintIcon | `IconName` | — |
| hintColor | `FilamentColor` | — |
| actions | `ReactNode` | — |
| alignment | `EntryAlignment` | — |
| hidden | `boolean` | — |
| visible | `boolean` | — |
| columnSpan | `ColumnSpan \| 'full'` | — |
| columnStart | `ColumnStart` | — |
| className | `string` | — |
| items * | `readonly T[] \| null \| undefined` | — |
| contained | `boolean` | — |
| columns | `ColumnsConfig` | — |
| tableColumns | `readonly RepeatableEntryTableColumn[]` | — |
| renderItem * | `(item: T, index: number) => ReactNode` | — |
| renderTableCell | `(item: T, index: number, column: RepeatableEntryTableColumn) => ReactNode` | — |
| getItemKey | `(item: T, index: number) => string \| number` | — |
