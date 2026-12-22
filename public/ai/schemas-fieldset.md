# Fieldset (Schemas)

Fieldset schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/schemas-fieldset
- Markdown: /ai/schemas-fieldset.md
- Source: src/components/schemas/Fieldset.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schemas-fieldset
```

```tsx
import { Fieldset } from 'filament-ui-react/components/schemas/schemas-fieldset';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| label | `ReactNode` | — |
| labelHidden | `boolean` | false |
| required | `boolean` | false |
| contained | `boolean` | true |
| children * | `ReactNode` | — |
