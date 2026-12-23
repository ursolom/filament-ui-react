# Repeater (Forms)

Cursor contract: rows: content flex-1 + inline actions, no card/header (repeater.css:121).

- Docs: /docs/components/repeater
- Markdown: /ai/repeater.md
- Source: src/components/forms/Repeater.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add repeater
```

```tsx
import { Repeater } from 'filament-ui-react/components/forms/repeater';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Controlled field: value + onChange owned by you (or schema-bound by name inside <Schema> for TextInput/Textarea). Load the record, map the API field into state, submit state back; server validation errors go to the error prop (or schema errors via Form/useForm).

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id * | `string` | — |
| value | `T[]` | — |
| onChange | `(value: T[]) => void` | — |
| defaultValue | `T[]` | — |
| createItem * | `() => T` | — |
| renderItem * | `( item: T, index: number, updateItem: (patch: Partial<T>) => void` | — |
| tableColumns | `readonly RepeaterTableColumn[]` | — |
| renderTableCell | `( item: T, index: number, column: RepeaterTableColumn, updateItem: (patch: Partial<T>) => void` | — |
| addable | `boolean` | — |
| deletable | `boolean` | — |
| cloneable | `boolean` | — |
| reorderable | `'drag' \| 'buttons' \| 'both' \| false` | — |
| collapsible | `boolean` | — |
| defaultCollapsed | `boolean` | — |
| itemLabel | `(item: T, index: number) => ReactNode` | — |
| itemNumbers | `boolean` | — |
| itemHeaders | `boolean` | — |
| truncateItemLabel | `boolean` | — |
| addBetween | `boolean` | — |
| labelBetweenItems | `string` | — |
| addActionLabel | `string` | — |
| addActionAlignment | `'start' \| 'center' \| 'end'` | — |
| minItems | `number` | — |
| defaultItems | `number` | — |
| maxItems | `number` | — |
| inset | `boolean` | — |
| compact | `boolean` | — |
| gridColumns | `1 \| 2` | — |
| simple | `boolean` | — |
| extraItemActions | `readonly RepeaterItemAction<T>[]` | — |
| relationship | `string` | — |
| onSaveRelationship | `(items: T[]) => void` | — |
| orderColumn | `string` | — |
