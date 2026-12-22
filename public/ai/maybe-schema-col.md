# MaybeSchemaCol (Schemas)

Internal helper used by schema layout components to optionally wrap themselves in.fi-grid-col only when grid placement props or maxWidth/liberated/growable are passed.

- Docs: /docs/components/maybe-schema-col
- Markdown: /ai/maybe-schema-col.md
- Source: src/components/schemas/schema.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add maybe-schema-col
```

```tsx
import { MaybeSchemaCol } from 'filament-ui-react/components/schemas/maybe-schema-col';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

_No extractable props interface; see the usage and source._
