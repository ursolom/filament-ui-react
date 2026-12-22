# EmptyState (Primitives)

(dark bg-gray-900 ring-white/10); not-contained strips card chrome only.

- Docs: /docs/components/primitives-empty-state
- Markdown: /ai/primitives-empty-state.md
- Source: src/components/primitives/EmptyState.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add primitives-empty-state
```

```tsx
import { EmptyState } from 'filament-ui-react/components/primitives/primitives-empty-state';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| heading * | `ReactNode` | — |
| headingAs | `'h1' \| 'h2' \| 'h3' \| 'h4'` | 'h2' |
| description | `ReactNode` | — |
| icon | `IconName` | — |
| iconColor | `FilamentColor` | 'primary' |
| iconSize | `FilamentIconSize` | 'lg' |
| compact | `boolean` | false |
| contained | `boolean` | true |
| footer | `ReactNode` | — |
| className | `string` | '' |
