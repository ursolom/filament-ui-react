# TimePicker (Forms)

Time Picker form field from the Filament forms system, with label, helper text, validation state and hint actions handled by the field wrapper.

- Docs: /docs/components/time-picker
- Markdown: /ai/time-picker.md
- Source: src/components/forms/TimePicker.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add time-picker
```

```tsx
import { TimePicker } from 'filament-ui-react/components/forms/time-picker';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Controlled field: value + onChange owned by you (or schema-bound by name inside <Schema> for TextInput/Textarea). Load the record, map the API field into state, submit state back; server validation errors go to the error prop (or schema errors via Form/useForm).

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id | `string` | — |
| className | `string` | — |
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
| required | `boolean` | — |
| markAsRequired | `boolean` | — |
| requiredDescription | `string` | — |
| disabled | `boolean` | — |
| readOnly | `boolean` | — |
| error | `FieldError` | — |
| showAllValidationMessages | `boolean` | — |
| autofocus | `boolean` | — |
| placeholder | `string` | — |
| value | `string \| null` | — |
| onChange | `(value: string \| null) => void` | — |
| defaultValue | `string \| null` | — |
| seconds | `boolean` | — |
| minDate | `string` | — |
| maxDate | `string` | — |
| disabledDates | `readonly string[]` | — |
| defaultFocusedDate | `string` | — |
| firstDayOfWeek | `number` | — |
| hoursStep | `number` | — |
| minutesStep | `number` | — |
| secondsStep | `number` | — |
| closeOnDateSelection | `boolean` | — |
| displayFormat | `string` | — |
| format | `string` | — |
| locale | `string` | — |
| timezone | `string` | — |
| datalist | `readonly string[]` | — |
| native | `boolean` | — |
| icon | `IconName \| false` | — |
| prefix | `ReactNode` | — |
| suffix | `ReactNode` | — |
| prefixIcon | `IconName` | — |
| suffixIcon | `IconName` | — |
| prefixIconColor | `FilamentColor` | — |
| suffixIconColor | `FilamentColor` | — |
| inlinePrefix | `boolean` | — |
| inlineSuffix | `boolean` | — |
| prefixActions | `ReactNode` | — |
| suffixActions | `ReactNode` | — |
| loading | `boolean` | — |
