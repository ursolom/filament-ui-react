# BulkAction (Actions)

Action operating on selected records; shown in the selection toolbar, hidden until selection is non-empty. Handler receives selected records (or IDs only with fetchSelectedRecords=false). Selection cleared only

- Docs: /docs/components/bulk-action
- Markdown: /ai/bulk-action.md
- Source: src/components/actions/BulkAction.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add bulk-action
```

```tsx
import { BulkAction } from 'filament-ui-react/components/actions/bulk-action';
```

Styles: import tokens + the actions sheet once (see /llms.txt).

## Backend wiring

Like Action, over selectedIds; request adapter sends { ids: selectedIds } by default.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| def * | `ActionDef<Row>` | — |
| records * | `Row[]` | — |
| selectedIds * | `string[]` | — |
| onDeselect | `() => void` | — |
| className | `string` | — |
