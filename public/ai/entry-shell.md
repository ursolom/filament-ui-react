# EntryShell (Infolists)

Entry Shell read-only infolist entry for view pages, composed inside an Infolist schema.

- Docs: /docs/components/entry-shell
- Markdown: /ai/entry-shell.md
- Source: src/components/infolists/EntryShell.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add entry-shell
```

```tsx
import { EntryShell } from 'filament-ui-react/components/infolists/entry-shell';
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
| hiddenLabel | `boolean` | false |
| disableLabel | `boolean` | false |
| inlineLabel | `boolean` | false |
| placeholder | `ReactNode` | — |
| helperText | `ReactNode` | — |
| hint | `ReactNode` | — |
| hintIcon | `IconName` | — |
| hintColor | `FilamentColor` | 'gray' |
| actions | `ReactNode` | — |
| alignment | `EntryAlignment` | — |
| hidden | `boolean` | — |
| visible | `boolean` | — |
| columnSpan | `ColumnSpan \| 'full'` | — |
| columnStart | `ColumnStart` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
