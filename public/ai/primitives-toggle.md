# Toggle (Primitives)

Toggle UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/primitives-toggle
- Markdown: /ai/primitives-toggle.md
- Source: src/components/primitives/Toggle.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add primitives-toggle
```

```tsx
import { Toggle } from 'filament-ui-react/components/primitives/primitives-toggle';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| checked * | `boolean` | — |
| onChange * | `(checked: boolean) => void` | — |
| onColor | `FilamentColor` | 'primary' |
| offColor | `FilamentColor` | 'gray' |
| onIcon | `IconName` | — |
| offIcon | `IconName` | — |
| disabled | `boolean` | false |
| ariaLabel | `string` | — |
| ariaLabelledBy | `string` | — |
| id | `string` | — |
| name | `string` | — |
| autoFocus | `boolean` | false |
| ariaDescribedBy | `string` | — |
| ariaInvalid | `boolean` | — |
| className | `string` | '' |
