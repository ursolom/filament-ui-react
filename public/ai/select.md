# Select (Forms)

Select form field from the Filament forms system, with label, helper text, validation state and hint actions handled by the field wrapper.

- Docs: /docs/components/select
- Markdown: /ai/select.md
- Source: src/components/forms/Select.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add select
```

```tsx
import { Select } from 'filament-ui-react/components/forms/select';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Async options: optionsEndpoint={{ url: '/api/brands', queryParam: 'search', params, mapOption }} or loadOptions={async (query) => [{value, label}]}; static options array also works. Stored value is the option value (id).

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
| required | `boolean` | — |
| markAsRequired | `boolean` | — |
| requiredDescription | `string` | — |
| disabled | `boolean` | — |
| readOnly | `boolean` | false |
| error | `FieldError` | — |
| showAllValidationMessages | `boolean` | — |
| autofocus | `boolean` | — |
| placeholder | `string` | 'Select an option' |
| value | `FieldKey \| FieldKey[] \| boolean \| null` | — |
| onChange | `(value: FieldKey \| FieldKey[] \| boolean \| null) => void` | — |
| defaultValue | `FieldKey \| FieldKey[] \| boolean \| null` | — |
| options | `SelectOptionsSource` | — |
| loadOptions | `SelectOptionsLoader` | — |
| optionsEndpoint | `string \| SelectOptionsEndpoint` | — |
| multiple | `boolean` | false |
| searchable | `boolean` | false |
| searchLabels | `boolean` | true |
| searchValues | `boolean` | false |
| searchDebounce | `number` | 1000 |
| native | `boolean` | false |
| boolean | `boolean` | false |
| trueLabel | `string` | 'Yes' |
| falseLabel | `string` | 'No' |
| clearable | `boolean` | true |
| reorderable | `boolean` | false |
| allowHtml | `boolean` | false |
| wrapOptionLabels | `boolean` | false |
| position | `'bottom' \| 'top'` | 'bottom' |
| optionsLimit | `number` | — |
| maxItems | `number` | — |
| noOptionsMessage | `string` | 'No options' |
| noSearchResultsMessage | `string` | 'No options match your search.' |
| searchPrompt | `string` | 'Start typing to search...' |
| searchingMessage | `string` | 'Searching...' |
| loading | `boolean` | false |
| disableOptionWhen | `(option: FieldOption) => boolean` | — |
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
| onCreateOption | `() => void` | — |
| createOptionModalHeading | `string` | 'Create option' |
| createOptionForm | `(helpers: { close: () => void }) => ReactNode` | — |
| preload | `boolean` | false |
| onEditOption | `(option: FieldOption) => void` | — |
| editOptionModalHeading | `string` | 'Edit option' |
| editOptionForm | `(helpers: { close: () => void; option: FieldOption; }) => ReactNode` | — |
| manageOptionForm | `(helpers: { close: () => void; option: FieldOption \| null; }) => ReactNode` | — |
