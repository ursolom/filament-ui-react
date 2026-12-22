# SchemaContext (Schemas)

Validation errors for a field from schema state (server errors mapped by Form/useForm land here, keyed by field name/path).

- Docs: /docs/components/schema-context
- Markdown: /ai/schema-context.md
- Source: src/components/schemas/schema.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schema-context
```

```tsx
import { SchemaContext } from 'filament-ui-react/components/schemas/schema-context';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

_No extractable props interface; see the usage and source._
