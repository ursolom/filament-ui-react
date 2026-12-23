# TagsInput (Forms)

Tags Input form field from the Filament forms system, with label, helper text, validation state and hint actions handled by the field wrapper.

- Docs: /docs/components/tags-input
- Markdown: /ai/tags-input.md
- Source: src/components/forms/TagsInput.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add tags-input
```

```tsx
import { TagsInput } from 'filament-ui-react/components/forms/tags-input';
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
| readOnly | `boolean` | false |
| error | `FieldError` | — |
| showAllValidationMessages | `boolean` | — |
| autofocus | `boolean` | false |
| placeholder | `string` | — |
| value | `string[]` | — |
| onChange | `(value: string[]) => void` | — |
| defaultValue | `string[]` | — |
| separator | `string` | ' |
| splitKeys | `readonly string[]` | [] |
| suggestions | `readonly string[]` | — |
| tagPrefix | `string` | — |
| tagSuffix | `string` | — |
| reorderable | `boolean` | false |
| color | `FilamentColor` | 'primary' |
| prefix | `ReactNode` | — |
| suffix | `ReactNode` | — |
| prefixIcon | `IconName` | — |
| suffixIcon | `IconName` | — |
| prefixIconColor | `FilamentColor` | — |
| suffixIconColor | `FilamentColor` | — |
| inlinePrefix | `boolean` | false |
| inlineSuffix | `boolean` | false |
| prefixActions | `ReactNode` | — |
| suffixActions | `ReactNode` | — |
| loading | `boolean` | false |
