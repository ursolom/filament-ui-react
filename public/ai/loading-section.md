# LoadingSection (Primitives)

Loading Section UI primitive from the Filament support components, themed entirely by design tokens.

- Docs: /docs/components/loading-section
- Markdown: /ai/loading-section.md
- Source: src/components/primitives/LoadingSection.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add loading-section
```

```tsx
import { LoadingSection } from 'filament-ui-react/components/primitives/loading-section';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| height | `string` | — |
| label | `string` | — |
| columnSpan | `GridColumnSpan` | — |
| columnStart | `GridColumnStart` | — |
| className | `string` | '' |
| children | `ReactNode` | — |
