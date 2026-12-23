# MultiSelect (Forms)

@deprecated Use Select with `multiple={true}` instead.

- Docs: /docs/components/multi-select
- Markdown: /ai/multi-select.md
- Source: src/components/forms/MultiSelect.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add multi-select
```

```tsx
import { MultiSelect } from 'filament-ui-react/components/forms/multi-select';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Same async options contract as Select (optionsEndpoint / loadOptions); value is an array of option values.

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
| options | `SelectOptionsSource` | — |
| loadOptions | `SelectOptionsLoader` | — |
| optionsEndpoint | `string \| SelectOptionsEndpoint` | — |
| searchable | `boolean` | — |
| searchLabels | `boolean` | — |
| searchValues | `boolean` | — |
| searchDebounce | `number` | — |
| boolean | `boolean` | — |
| trueLabel | `string` | — |
| falseLabel | `string` | — |
| clearable | `boolean` | — |
| reorderable | `boolean` | — |
| allowHtml | `boolean` | — |
| wrapOptionLabels | `boolean` | — |
| position | `'bottom' \| 'top'` | — |
| optionsLimit | `number` | — |
| maxItems | `number` | — |
| noOptionsMessage | `string` | — |
| noSearchResultsMessage | `string` | — |
| searchPrompt | `string` | — |
| searchingMessage | `string` | — |
| loading | `boolean` | — |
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
| createOptionModalHeading | `string` | — |
| createOptionForm | `(helpers: { close: () => void }) => ReactNode` | — |
| preload | `boolean` | — |
| onEditOption | `(option: FieldOption) => void` | — |
| editOptionModalHeading | `string` | — |
| editOptionForm | `(helpers: { close: () => void; option: FieldOption; }) => ReactNode` | — |
| manageOptionForm | `(helpers: { close: () => void; option: FieldOption \| null; }) => ReactNode` | — |
