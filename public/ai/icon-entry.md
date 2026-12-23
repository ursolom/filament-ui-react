# IconEntry (Infolists)

Icon Entry read-only infolist entry for view pages, composed inside an Infolist schema.

- Docs: /docs/components/icon-entry
- Markdown: /ai/icon-entry.md
- Source: src/components/infolists/IconEntry.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add icon-entry
```

```tsx
import { IconEntry } from 'filament-ui-react/components/infolists/icon-entry';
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
| value * | `IconEntryValue` | — |
| boolean | `boolean` | false |
| trueIcon | `IconName \| false` | 'o-check-circle' |
| falseIcon | `IconName \| false` | 'o-x-circle' |
| trueColor | `FilamentColor` | 'success' |
| falseColor | `FilamentColor` | 'danger' |
| iconForValue | `(item: boolean \| string \| number) => IconName \| undefined` | — |
| colorForValue | `(item: boolean \| string \| number) => FilamentColor \| undefined` | — |
| size | `FilamentIconSize` | 'lg' |
| listWithLineBreaks | `boolean` | false |
| href | `string` | — |
| openUrlInNewTab | `boolean` | false |
