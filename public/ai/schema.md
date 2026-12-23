# Schema (Schemas)

Derives a child schema context, rebasing get/set/utilities onto the child's statePath. Without this, fields inside a statePath/relationship container (Group, Section, Grid…) read and write at the root path

- Docs: /docs/components/schema
- Markdown: /ai/schema.md
- Source: src/components/schemas/schema.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schema
```

```tsx
import { Schema } from 'filament-ui-react/components/schemas/schema';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Owns form state: state + onStateChange (controlled) or defaultState; errors map by field name; operation create|edit|view drives hiddenOn/disabledOn. Pair with <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| statePath | `string` | '' |
| state | `SchemaState` | — |
| defaultState | `SchemaState` | — |
| onStateChange | `(next: SchemaState) => void` | — |
| errors | `SchemaErrors` | — |
| record | `Record<string, unknown> \| null` | — |
| operation | `SchemaOperation` | — |
| disabled | `boolean` | false |
| columns | `ColumnsConfig` | — |
| gap | `boolean` | true |
| dense | `boolean` | false |
| inline | `boolean` | false |
| alignment | `SchemaAlignment` | — |
| headingLevel | `number` | 2 |
| loading | `boolean` | false |
| loadingError | `ReactNode` | — |
| className | `string` | '' |
| children | `ReactNode` | — |
