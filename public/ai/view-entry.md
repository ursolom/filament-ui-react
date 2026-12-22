# ViewEntry (Infolists)

View Entry read-only infolist entry for view pages, composed inside an Infolist schema.

- Docs: /docs/components/view-entry
- Markdown: /ai/view-entry.md
- Source: src/components/infolists/ViewEntry.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add view-entry
```

```tsx
import { ViewEntry } from 'filament-ui-react/components/infolists/view-entry';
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
| value | `T` | — |
| viewData | `Record<string, unknown>` | — |
| render | `(ctx: ViewEntryRenderContext<T>) => ReactNode` | — |
| component | `ComponentType<ViewEntryRenderContext<T>>` | — |
| children | `ReactNode` | — |
