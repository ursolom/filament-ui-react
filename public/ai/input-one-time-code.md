# InputOneTimeCode (Primitives)

Input One Time Code UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/input-one-time-code
- Markdown: /ai/input-one-time-code.md
- Source: src/components/primitives/InputOneTimeCode.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add input-one-time-code
```

```tsx
import { InputOneTimeCode } from 'filament-ui-react/components/primitives/input-one-time-code';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| value * | `string` | — |
| onChange * | `(value: string) => void` | — |
| length | `number` | 6 |
| disabled | `boolean` | false |
| autoFocus | `boolean` | false |
| ariaLabel | `string` | 'One-time code' |
| name | `string` | — |
| id | `string` | — |
| className | `string` | '' |
| readOnly | `boolean` | false |
| placeholder | `string` | — |
| ariaDescribedBy | `string` | — |
| ariaInvalid | `boolean` | — |
| ariaLabelledBy | `string` | — |
