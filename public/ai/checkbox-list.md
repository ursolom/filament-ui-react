# CheckboxList (Forms)

(checkbox-list.js matchesSearch + normalize-search-string.js). CheckboxList renders flat options only, grouping is a React extension sharing the FieldOptionGroup shape Select already uses.

- Docs: /docs/components/checkbox-list
- Markdown: /ai/checkbox-list.md
- Source: src/components/forms/CheckboxList.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add checkbox-list
```

```tsx
import { CheckboxList } from 'filament-ui-react/components/forms/checkbox-list';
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
| required | `boolean` | — |
| markAsRequired | `boolean` | — |
| requiredDescription | `string` | — |
| disabled | `boolean` | — |
| error | `FieldError` | — |
| showAllValidationMessages | `boolean` | — |
| autofocus | `boolean` | — |
| value | `FieldKey[]` | — |
| onChange | `(value: FieldKey[]) => void` | — |
| defaultValue | `FieldKey[]` | — |
| options * | `readonly FieldOptionsEntry[]` | — |
| descriptions | `Record<string, string>` | — |
| columns | `ColumnsConfig` | 1 |
| gridDirection | `'row' \| 'column'` | 'row' |
| searchable | `boolean` | false |
| searchPrompt | `string` | 'Search...' |
| noSearchResultsMessage | `string` | 'No options match your search.' |
| bulkToggleable | `boolean` | false |
| maxItems | `number` | — |
| minItems | `number` | — |
| allowHtml | `boolean` | false |
| searchDebounce | `number` | 0 |
| disableOptionWhen | `(option: FieldOption) => boolean` | — |
