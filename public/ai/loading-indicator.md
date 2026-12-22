# LoadingIndicator (Primitives)

Loading Indicator UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/loading-indicator
- Markdown: /ai/loading-indicator.md
- Source: src/components/primitives/LoadingIndicator.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add loading-indicator
```

```tsx
import { LoadingIndicator } from 'filament-ui-react/components/primitives/loading-indicator';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| size | `FilamentIconSize` | 'md' |
| className | `string` | '' |
