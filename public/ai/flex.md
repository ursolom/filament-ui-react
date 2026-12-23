# Flex (Schemas)

+ alignStart/Center/End/Justify/Between/Left/Right, verticalAlignment + verticallyAlignStart/Center/End.

- Docs: /docs/components/flex
- Markdown: /ai/flex.md
- Source: src/components/schemas/Flex.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add flex
```

```tsx
import { Flex } from 'filament-ui-react/components/schemas/flex';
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
| from | `ViewportBreakpoint` | 'default' |
| alignment | `SchemaAlignment` | — |
| verticalAlignment | `SchemaVerticalAlignment` | — |
| dense | `boolean` | — |
