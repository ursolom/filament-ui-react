# RelationshipRepeater (Forms)

@deprecated Use `Repeater` with the `relationship` prop instead.

- Docs: /docs/components/relationship-repeater
- Markdown: /ai/relationship-repeater.md
- Source: src/components/forms/RelationshipRepeater.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add relationship-repeater
```

```tsx
import { RelationshipRepeater } from 'filament-ui-react/components/forms/relationship-repeater';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Controlled field: value + onChange owned by you (or schema-bound by name inside <Schema> for TextInput/Textarea). Load the record, map the API field into state, submit state back; server validation errors go to the error prop (or schema errors via Form/useForm).

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id * | `string` | — |
