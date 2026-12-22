# FieldWrapper (Forms)

Field Wrapper form field from the Filament forms system, with label, helper text, validation state and hint actions handled by the field wrapper.

- Docs: /docs/components/field-wrapper
- Markdown: /ai/field-wrapper.md
- Source: src/components/forms/FieldWrapper.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add field-wrapper
```

```tsx
import { FieldWrapper } from 'filament-ui-react/components/forms/field-wrapper';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Controlled field: value + onChange owned by you (or schema-bound by name inside <Schema> for TextInput/Textarea). Load the record, map the API field into state, submit state back; server validation errors go to the error prop (or schema errors via Form/useForm).

## Props

| Prop | Type | Default |
| --- | --- | --- |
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
| id * | `string` | — |
| name * | `string` | — |
| label | `ReactNode` | — |
| hiddenLabel | `boolean` | false |
| disableLabel | `boolean` | false |
| labelTag | `'label' \| 'span'` | 'label' |
| labelPrefix | `ReactNode` | — |
| labelPrefixVariant | `'checkbox' \| 'toggle'` | — |
| labelSuffix | `ReactNode` | — |
| inlineLabel | `boolean` | false |
| helperText | `ReactNode` | — |
| required | `boolean` | false |
| markAsRequired | `boolean` | false |
| requiredDescription | `string` | — |
| disabled | `boolean` | — |
| error | `FieldError` | — |
| showAllValidationMessages | `boolean` | false |
| plain | `boolean` | false |
| children * | `ReactNode` | — |
