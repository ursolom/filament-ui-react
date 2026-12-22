# Image (Schemas)

Image schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/image
- Markdown: /ai/image.md
- Source: src/components/schemas/Image.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add image
```

```tsx
import { Image } from 'filament-ui-react/components/schemas/image';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id | `string` | — |
| className | `string` | '' |
| hidden | `SchemaVisibilityProp` | — |
| visible | `SchemaVisibilityProp` | — |
| hiddenOn | `SchemaOperation \| SchemaOperation[]` | — |
| visibleOn | `SchemaOperation \| SchemaOperation[]` | — |
| disabled | `SchemaDisabledProp` | — |
| disabledOn | `SchemaOperation \| SchemaOperation[]` | — |
| columnSpan | `ColumnSpan` | — |
| columnSpanFull | `boolean` | — |
| columnStart | `ColumnStart` | — |
| columnOrder | `ColumnOrder` | — |
| maxWidth | `SchemaWidth` | — |
| growable | `boolean` | — |
| liberatedFromContainerGrid | `boolean` | — |
| statePath | `string` | — |
| src * | `string \| ((utils: ReturnType<typeof useSchema>['utilities']) => string)` | — |
| alt * | `string \| ((utils: ReturnType<typeof useSchema>['utilities']) => string)` | — |
| width | `number \| string` | — |
| height | `number \| string` | — |
| size | `number \| string` | — |
| alignment | `SchemaAlignment` | — |
| tooltip | `string` | — |
