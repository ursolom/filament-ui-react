# ButtonGroup (Primitives)

Pure CSS segmented container for adjacent Button primitives. Outer 8px radius, shared ring/shadow-sm, square inner corners, 1px hairline dividers.

- Docs: /docs/components/button-group
- Markdown: /ai/button-group.md
- Source: src/components/primitives/ButtonGroup.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add button-group
```

```tsx
import { ButtonGroup } from 'filament-ui-react/components/primitives/button-group';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| className | `string` | '' |
| children * | `ReactNode` | — |
