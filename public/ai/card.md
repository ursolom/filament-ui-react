# Card (Primitives)

Card UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/card
- Markdown: /ai/card.md
- Source: src/components/primitives/Card.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add card
```

```tsx
import { Card } from 'filament-ui-react/components/primitives/card';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| children * | `ReactNode` | — |
