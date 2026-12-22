# Form (Schemas)

Form schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/form
- Markdown: /ai/form.md
- Source: src/components/schemas/Form.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add form
```

```tsx
import { Form } from 'filament-ui-react/components/schemas/form';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Submit adapter: endpoint={{ url, method, headers, mapData, mapErrors }} sends schema state as JSON and maps 422 errors to fields; submit={async ({data}) => …} is the handler form. onSubmitSuccess/onSubmitError callbacks. useForm() wraps it headlessly.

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
| onSubmit | `(event: FormEvent<HTMLFormElement>) => void \| Promise<void>` | — |
| submit | `FormSubmitAdapter` | — |
| endpoint | `string \| FormSubmitEndpoint` | — |
| mapData | `(data: Record<string, unknown>) => Record<string, unknown>` | — |
| onSubmitSuccess | `(result: unknown, data: Record<string, unknown>) => void` | — |
| onSubmitError | `(error: Error, data: Record<string, unknown>) => void` | — |
| header | `ReactNode` | — |
| footer | `ReactNode` | — |
| dense | `boolean` | false |
| columns | `ColumnsConfig` | — |
| noValidate | `boolean` | true |
