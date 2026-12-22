# InputCheckbox (Primitives)

Input Checkbox UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/input-checkbox
- Markdown: /ai/input-checkbox.md
- Source: src/components/primitives/InputCheckbox.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add input-checkbox
```

```tsx
import { InputCheckbox } from 'filament-ui-react/components/primitives/input-checkbox';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| valid | `boolean` | true |
| indeterminate | `boolean` | false |
