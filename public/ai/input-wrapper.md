# InputWrapper (Primitives)

Input Wrapper UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/input-wrapper
- Markdown: /ai/input-wrapper.md
- Source: src/components/primitives/InputWrapper.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add input-wrapper
```

```tsx
import { InputWrapper } from 'filament-ui-react/components/primitives/input-wrapper';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| prefix | `ReactNode` | — |
| suffix | `ReactNode` | — |
| prefixIcon | `IconName` | — |
| suffixIcon | `IconName` | — |
| prefixIconColor | `FilamentColor` | — |
| suffixIconColor | `FilamentColor` | — |
| inlinePrefix | `boolean` | false |
| inlineSuffix | `boolean` | false |
| prefixActions | `ReactNode` | — |
| suffixActions | `ReactNode` | — |
| valid | `boolean` | true |
| disabled | `boolean` | false |
| loading | `boolean` | false |
| className | `string` | '' |
| children * | `ReactNode` | — |
