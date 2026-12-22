# ColorEntry (Infolists)

Color Entry read-only infolist entry for view pages, composed inside an Infolist schema.

- Docs: /docs/components/color-entry
- Markdown: /ai/color-entry.md
- Source: src/components/infolists/ColorEntry.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add color-entry
```

```tsx
import { ColorEntry } from 'filament-ui-react/components/infolists/color-entry';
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
| value * | `string \| readonly string[] \| null \| undefined` | — |
| copyable | `boolean` | false |
| copyMessage | `string` | 'Copied' |
| wrap | `boolean` | true |
