# TextEntry (Infolists)

Text Entry read-only infolist entry for view pages, composed inside an Infolist schema.

- Docs: /docs/components/text-entry
- Markdown: /ai/text-entry.md
- Source: src/components/infolists/TextEntry.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add text-entry
```

```tsx
import { TextEntry } from 'filament-ui-react/components/infolists/text-entry';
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
| placeholder | `ReactNode` | '—' |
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
| value * | `TextEntryValue` | — |
| badge | `boolean` | false |
| bulleted | `boolean` | false |
| listWithLineBreaks | `boolean` | false |
| prose | `boolean` | false |
| format | `(item: string \| number \| boolean) => string` | — |
| size | `TextEntrySize` | 'sm' |
| weight | `TextEntryWeight` | — |
| fontFamily | `TextEntryFontFamily` | — |
| color | `FilamentColor` | — |
| numeric | `boolean` | false |
| icon | `IconName` | — |
| iconPosition | `'before' \| 'after'` | 'before' |
| iconColor | `FilamentColor` | — |
| href | `string` | — |
| openUrlInNewTab | `boolean` | false |
| copyable | `boolean` | false |
| copyValue | `string` | — |
| copyMessage | `string` | 'Copied' |
| limitList | `number \| boolean` | — |
| expandableLimitedList | `boolean` | false |
| lineClamp | `number` | — |
| prefix | `ReactNode` | — |
| suffix | `ReactNode` | — |
