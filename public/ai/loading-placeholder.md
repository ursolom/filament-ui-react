# LoadingPlaceholder (Primitives)

Loading Placeholder UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/loading-placeholder
- Markdown: /ai/loading-placeholder.md
- Source: src/components/primitives/LoadingPlaceholder.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add loading-placeholder
```

```tsx
import { LoadingPlaceholder } from 'filament-ui-react/components/primitives/loading-placeholder';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| label | `string` | 'Loading...' |
| centered | `boolean` | false |
| size | `FilamentIconSize` | 'sm' |
| className | `string` | '' |
