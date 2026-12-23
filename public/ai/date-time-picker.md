# DateTimePicker (Forms)

Pinned source (read as plain text): hasTime and hasSeconds all true; shouldCloseOnDateSelection false; firstDayOfWeek 1 (Monday); display formats 'M j, Y' / 'M j, Y H:i' / 'M j, Y H:i:s' / 'H:i' / 'H:i:s'. Non-native trigger is a single

- Docs: /docs/components/date-time-picker
- Markdown: /ai/date-time-picker.md
- Source: src/components/forms/DateTimePicker.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add date-time-picker
```

```tsx
import { DateTimePicker } from 'filament-ui-react/components/forms/date-time-picker';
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
| value | `string \| null` | — |
| onChange | `(value: string \| null) => void` | — |
| defaultValue | `string \| null` | — |
| mode | `DateTimePickerMode` | 'datetime' |
| seconds | `boolean` | true |
| minDate | `string` | — |
| maxDate | `string` | — |
| disabledDates | `readonly string[]` | — |
| defaultFocusedDate | `string` | — |
| firstDayOfWeek | `number` | 1 |
| hoursStep | `number` | 1 |
| minutesStep | `number` | 1 |
| secondsStep | `number` | 1 |
| closeOnDateSelection | `boolean` | false |
| displayFormat | `string` | — |
| format | `string` | — |
| locale | `string` | — |
| timezone | `string` | — |
| datalist | `readonly string[]` | — |
| native | `boolean` | false |
| icon | `IconName \| false` | — |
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
