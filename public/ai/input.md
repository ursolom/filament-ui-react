# Input (Primitives)

Input UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/input
- Markdown: /ai/input.md
- Source: src/components/primitives/Input.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add input
```

```tsx
import { Input } from 'filament-ui-react/components/primitives/input';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| inlinePrefix | `boolean` | false |
| inlineSuffix | `boolean` | false |
| align | `InputAlignment` | 'start' |
