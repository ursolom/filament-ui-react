# Actions (Primitives)

Actions UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/primitives-actions
- Markdown: /ai/primitives-actions.md
- Source: src/components/primitives/Actions.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add primitives-actions
```

```tsx
import { Actions } from 'filament-ui-react/components/primitives/primitives-actions';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| alignment | `ActionsAlignment` | 'start' |
| fullWidth | `boolean` | false |
| className | `string` | '' |
| children | `ReactNode` | — |
