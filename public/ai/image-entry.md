# ImageEntry (Infolists)

Image Entry read-only infolist entry for view pages, composed inside an Infolist schema.

- Docs: /docs/components/image-entry
- Markdown: /ai/image-entry.md
- Source: src/components/infolists/ImageEntry.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add image-entry
```

```tsx
import { ImageEntry } from 'filament-ui-react/components/infolists/image-entry';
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
| src * | `string \| readonly string[] \| null \| undefined` | — |
| alt | `string \| ((src: string, index: number) => string)` | '' |
| circular | `boolean` | false |
| square | `boolean` | false |
| size | `string \| number` | — |
| width | `string \| number` | — |
| height | `string \| number` | — |
| stacked | `boolean` | false |
| overlap | `ImageEntryOverlap` | 2 |
| ring | `ImageEntryRing` | — |
| limit | `number` | 3 |
| limitedRemainingText | `boolean` | true |
| defaultImageUrl | `string` | — |
