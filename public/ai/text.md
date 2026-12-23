# Text (Schemas)

$tooltip(copyMessage, {theme, timeout: copyMessageDuration}); non-badge span role=button tabindex=0, Enter/Space activate.

- Docs: /docs/components/text
- Markdown: /ai/text.md
- Source: src/components/schemas/Text.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add text
```

```tsx
import { Text } from 'filament-ui-react/components/schemas/text';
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
| content | `ReactNode \| ((utils: ReturnType<typeof useSchema>['utilities']) => ReactNode)` | — |
| badge | `boolean` | false |
| size | `TextSize` | 'sm' |
| weight | `TextWeight` | — |
| fontFamily | `TextFontFamily` | — |
| color | `FilamentColor \| 'neutral'` | — |
| icon | `IconName` | — |
| iconPosition | `'before' \| 'after'` | 'before' |
| iconSize | `FilamentIconSize` | — |
| copyable | `boolean` | false |
| copyValue | `string` | — |
| tooltip | `string` | — |
