# Wizard (Schemas)

Wizard with fallback schema state so step fields bind by name.

- Docs: /docs/components/wizard
- Markdown: /ai/wizard.md
- Source: src/components/schemas/Wizard.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add wizard
```

```tsx
import { Wizard } from 'filament-ui-react/components/schemas/wizard';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id | `string` | — |
| className | `string` | — |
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
| steps * | `WizardStepDefinition[]` | — |
| activeStep | `number` | — |
| defaultActiveStep | `number` | — |
| onStepChange | `(index: number) => void` | — |
| skippable | `boolean` | — |
| contained | `boolean` | — |
| hiddenHeader | `boolean` | — |
| persistInQueryString | `boolean` | — |
| queryStringKey | `string` | — |
| previousLabel | `ReactNode` | — |
| nextLabel | `ReactNode` | — |
| submitLabel | `ReactNode` | — |
| cancelLabel | `ReactNode` | — |
| onSubmit | `() => void \| Promise<void>` | — |
| onCancel | `() => void` | — |
