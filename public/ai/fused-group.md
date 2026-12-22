# FusedGroup (Schemas)

Fused Group schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/fused-group
- Markdown: /ai/fused-group.md
- Source: src/components/schemas/FusedGroup.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add fused-group
```

```tsx
import { FusedGroup } from 'filament-ui-react/components/schemas/fused-group';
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
| children | `ReactNode` | — |
| label | `ReactNode` | — |
| helperText | `ReactNode` | — |
| error | `string` | — |
| required | `boolean` | false |
| columns | `ColumnsConfig` | — |
