# Hidden (Forms)

Hidden form field from the Filament forms system, with label, helper text, validation state and hint actions handled by the field wrapper.

- Docs: /docs/components/hidden
- Markdown: /ai/hidden.md
- Source: src/components/forms/Hidden.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add hidden
```

```tsx
import { Hidden } from 'filament-ui-react/components/forms/hidden';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Controlled field: value + onChange owned by you (or schema-bound by name inside <Schema> for TextInput/Textarea). Load the record, map the API field into state, submit state back; server validation errors go to the error prop (or schema errors via Form/useForm).

## Props

| Prop | Type | Default |
| --- | --- | --- |
| name * | `string` | — |
| id | `string` | — |
| value | `string \| number \| boolean \| null \| undefined` | — |
| defaultValue | `string \| number \| boolean \| null` | — |
