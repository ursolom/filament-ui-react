# ModalTableSelect (Forms)

PLACEHOLDER CONTRACT (aligns with EmbeddedTable: documented Callout placeholder contract when omitted (no invented table behavior).

- Docs: /docs/components/modal-table-select
- Markdown: /ai/modal-table-select.md
- Source: src/components/forms/ModalTableSelect.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add modal-table-select
```

```tsx
import { ModalTableSelect } from 'filament-ui-react/components/forms/modal-table-select';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Controlled field: value + onChange owned by you (or schema-bound by name inside <Schema> for TextInput/Textarea). Load the record, map the API field into state, submit state back; server validation errors go to the error prop (or schema errors via Form/useForm).

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id | `string` | — |
| className | `string` | '' |
| hidden | `SchemaVisibilityProp` | — |
| visible | `SchemaVisibilityProp` | — |
| hiddenOn | `SchemaOperation \| SchemaOperation[]` | — |
| visibleOn | `SchemaOperation \| SchemaOperation[]` | — |
| disabledOn | `SchemaOperation \| SchemaOperation[]` | — |
| columnSpan | `ColumnSpan` | — |
| columnSpanFull | `boolean` | — |
| columnStart | `ColumnStart` | — |
| columnOrder | `ColumnOrder` | — |
| maxWidth | `SchemaWidth` | — |
| growable | `boolean` | — |
| liberatedFromContainerGrid | `boolean` | — |
| statePath | `string` | — |
| hint | `ReactNode` | — |
| hintIcon | `IconName` | — |
| hintIconTooltip | `string` | — |
| hintColor | `FilamentColor` | — |
| hintActions | `ReactNode` | — |
| aboveLabel | `ReactNode` | — |
| belowLabel | `ReactNode` | — |
| beforeLabel | `ReactNode` | — |
| afterLabel | `ReactNode` | — |
| aboveContent | `ReactNode` | — |
| belowContent | `ReactNode` | — |
| beforeContent | `ReactNode` | — |
| afterContent | `ReactNode` | — |
| aboveErrorMessage | `ReactNode` | — |
| belowErrorMessage | `ReactNode` | — |
| name * | `string` | — |
| label | `ReactNode` | — |
| hiddenLabel | `boolean` | — |
| disableLabel | `boolean` | — |
| inlineLabel | `boolean` | — |
| helperText | `ReactNode` | — |
| required | `boolean` | false |
| markAsRequired | `boolean` | — |
| requiredDescription | `string` | — |
| disabled | `boolean` | — |
| error | `FieldError` | — |
| showAllValidationMessages | `boolean` | — |
| autofocus | `boolean` | — |
| placeholder | `string` | 'None selected' |
| value * | `FieldKey \| FieldKey[] \| null` | — |
| onChange * | `(value: FieldKey \| FieldKey[] \| null) => void` | — |
| multiple | `boolean` | false |
| maxItems | `number` | — |
| selectedLabels | `Record<FieldKey, string>` | {} |
| badge | `boolean` | — |
| badgeColor | `FilamentColor` | 'primary' |
| actionLabel | `string` | 'Select' |
| modalHeading | `string` | 'Select record' |
| renderTable | `(ctx: ModalTableSelectRenderContext) => ReactNode` | — |
| tableName | `string` | — |
