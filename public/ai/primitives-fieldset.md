# Fieldset (Primitives)

(real border, not ring; no background or shadow). (negative margin + padding sits cleanly across top border gap).

- Docs: /docs/components/primitives-fieldset
- Markdown: /ai/primitives-fieldset.md
- Source: src/components/primitives/Fieldset.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add primitives-fieldset
```

```tsx
import { Fieldset } from 'filament-ui-react/components/primitives/primitives-fieldset';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| label | `ReactNode` | — |
| labelHidden | `boolean` | false |
| required | `boolean` | false |
| contained | `boolean` | true |
| children * | `ReactNode` | — |
