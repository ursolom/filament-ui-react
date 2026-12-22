# InputSelect (Primitives)

Input Select UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/input-select
- Markdown: /ai/input-select.md
- Source: src/components/primitives/InputSelect.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add input-select
```

```tsx
import { InputSelect } from 'filament-ui-react/components/primitives/input-select';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| inlinePrefix | `boolean` | false |
| inlineSuffix | `boolean` | false |
