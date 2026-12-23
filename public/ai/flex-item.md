# FlexItem (Schemas)

+ alignStart/Center/End/Justify/Between/Left/Right, verticalAlignment + verticallyAlignStart/Center/End.

- Docs: /docs/components/flex-item
- Markdown: /ai/flex-item.md
- Source: src/components/schemas/Flex.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add flex-item
```

```tsx
import { FlexItem } from 'filament-ui-react/components/schemas/flex-item';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| growable | `boolean` | false |
| hidden | `SchemaVisibilityProp` | — |
| visible | `SchemaVisibilityProp` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
