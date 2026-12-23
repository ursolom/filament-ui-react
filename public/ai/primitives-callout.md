# Callout (Primitives)

(dark bg-gray-900 ring-white/10), shadow NONE (ring only). color-mix(in oklab, var(--gray-900) 90%, var(--color-400)) dark. default slot — only heading/description/footer/controls props. `children` below is a React extension rendered after description.

- Docs: /docs/components/primitives-callout
- Markdown: /ai/primitives-callout.md
- Source: src/components/primitives/Callout.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add primitives-callout
```

```tsx
import { Callout } from 'filament-ui-react/components/primitives/primitives-callout';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| color | `FilamentColor` | 'gray' |
| icon | `IconName` | — |
| iconColor | `FilamentColor` | — |
| iconSize | `FilamentIconSize` | 'md' |
| heading | `ReactNode` | — |
| description | `ReactNode` | — |
| footer | `ReactNode` | — |
| controls | `ReactNode` | — |
| children | `ReactNode` | — |
