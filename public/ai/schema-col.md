# SchemaCol (Schemas)

Validation errors for a field from schema state (server errors mapped by Form/useForm land here, keyed by field name/path).

- Docs: /docs/components/schema-col
- Markdown: /ai/schema-col.md
- Source: src/components/schemas/schema.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schema-col
```

```tsx
import { SchemaCol } from 'filament-ui-react/components/schemas/schema-col';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| columnSpan | `ColumnSpan` | — |
| columnSpanFull | `boolean` | — |
| columnStart | `ColumnStart` | — |
| columnOrder | `ColumnOrder` | — |
| maxWidth | `SchemaWidth` | — |
| growable | `boolean` | — |
| liberatedFromContainerGrid | `boolean` | — |
| hidden | `SchemaVisibilityProp` | — |
| visible | `SchemaVisibilityProp` | — |
| className | `string` | '' |
| children | `ReactNode` | — |
