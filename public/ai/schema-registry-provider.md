# SchemaRegistryProvider (Schemas)

Schema Registry Provider schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/schema-registry-provider
- Markdown: /ai/schema-registry-provider.md
- Source: src/components/schemas/EmbeddedSchema.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schema-registry-provider
```

```tsx
import { SchemaRegistryProvider } from 'filament-ui-react/components/schemas/schema-registry-provider';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| schemas * | `SchemaRegistryMap` | — |
| children * | `ReactNode` | — |
