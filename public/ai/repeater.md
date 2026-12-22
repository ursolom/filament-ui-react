# Repeater (Forms)

Repeater form field from the Filament forms system, with label, helper text, validation state and hint actions handled by the field wrapper.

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
| value * | `T[]` | — |
| onChange * | `(value: T[]) => void` | — |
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
| maxItems | `number` | — |
| inset | `boolean` | — |
| compact | `boolean` | — |
| gridColumns | `1 \| 2` | — |
| relationship | `string` | — |
