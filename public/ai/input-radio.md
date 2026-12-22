# InputRadio (Primitives)

Input Radio UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/input-radio
- Markdown: /ai/input-radio.md
- Source: src/components/primitives/InputRadio.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add input-radio
```

```tsx
import { InputRadio } from 'filament-ui-react/components/primitives/input-radio';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| valid | `boolean` | true |
