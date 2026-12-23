# Builder (Forms)

Builder form field from the Filament forms system, with label, helper text, validation state and hint actions handled by the field wrapper.

- Docs: /docs/components/builder
- Markdown: /ai/builder.md
- Source: src/components/forms/Builder.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add builder
```

```tsx
import { Builder } from 'filament-ui-react/components/forms/builder';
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
| value | `BuilderBlockItem[]` | — |
| onChange | `(value: BuilderBlockItem[]) => void` | — |
| defaultValue | `BuilderBlockItem[]` | — |
| blocks * | `readonly BuilderBlockDef[]` | — |
| addable | `boolean` | true |
| deletable | `boolean` | true |
| cloneable | `boolean` | false |
| reorderable | `'drag' \| 'buttons' \| 'both' \| false` | 'drag' |
| collapsible | `boolean` | false |
| defaultCollapsed | `boolean` | false |
| blockLabels | `boolean` | true |
| blockNumbers | `boolean` | false |
| blockIcons | `boolean` | true |
| blockHeaders | `boolean` | true |
| blockPreviews | `boolean` | false |
| truncateBlockLabel | `boolean` | false |
| searchablePicker | `boolean` | false |
| searchPrompt | `string` | 'Search blocks...' |
| noSearchResultsMessage | `string` | 'No blocks match your search.' |
| pickerColumns | `1 \| 2 \| 3` | 2 |
| addActionLabel | `string` | 'Add to builder' |
| addActionAlignment | `'start' \| 'center' \| 'end'` | 'center' |
| addBetween | `boolean` | false |
| minItems | `number` | — |
| maxItems | `number` | — |
| inset | `boolean` | false |
| blockPickerWidth | `string` | — |
| searchDebounce | `number` | 0 |
| extraItemActions | `readonly BuilderItemAction[]` | — |
| editAction | `boolean \| { label?: string; modalHeading?: string }` | true |
