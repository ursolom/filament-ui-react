# Slider (Forms)

Filament bundles noUiSlider (package.json: "nouislider": "^15.8.1") and creates it directly on the field element; this component does the same with the exact pinned version (15.8.1) instead of hand-drawing a track.

- Docs: /docs/components/slider
- Markdown: /ai/slider.md
- Source: src/components/forms/Slider.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add slider
```

```tsx
import { Slider } from 'filament-ui-react/components/forms/slider';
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
| value | `number \| number[]` | — |
| onChange | `(value: number \| number[]) => void` | — |
| defaultValue | `number \| number[]` | — |
| min * | `number` | — |
| max * | `number` | — |
| step | `number` | — |
| decimalPlaces | `number` | — |
| vertical | `boolean` | false |
| orientation | `'horizontal' \| 'vertical'` | — |
| pips | `boolean \| SliderPipsConfig` | false |
| tooltips | `boolean \| ((value: number) => string)` | false |
| fillTrack | `boolean \| boolean[]` | true |
| minDifference | `number` | — |
| maxDifference | `number` | — |
| behavior | `string` | — |
| rtl | `boolean` | — |
| nonLinearPoints | `Record<string, number \| [number, number?]>` | — |
| rangePadding | `number \| [number, number]` | — |
