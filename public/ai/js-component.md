# JsComponent (Schemas)

Js Component schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/js-component
- Markdown: /ai/js-component.md
- Source: src/components/schemas/JsComponent.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add js-component
```

```tsx
import { JsComponent } from 'filament-ui-react/components/schemas/js-component';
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
| renderer * | `ComponentType<JsComponentRendererProps>` | — |
| config | `unknown` | — |
| value | `unknown` | — |
| onChange | `(value: unknown) => void` | — |
| fallback | `ReactNode` | — |
| loading | `boolean` | false |
| error | `ReactNode` | — |
