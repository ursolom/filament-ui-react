# FloatingPortal (Primitives)

FloatingPortal — shared top-layer popup host. Every popup (dropdown, select, date-time, color, builder picker, rich-editor menu, chart tooltip) renders through ReactDOM.createPortal into document.body at the --z-floating layer, positioned `fixed` from

- Docs: /docs/components/floating-portal
- Markdown: /ai/floating-portal.md
- Source: src/components/primitives/FloatingPortal.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add floating-portal
```

```tsx
import { FloatingPortal } from 'filament-ui-react/components/primitives/floating-portal';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| anchorRef * | `RefObject<HTMLElement \| null>` | — |
| placement | `FloatingPlacement` | 'bottom-start' |
| offset | `number` | 8 |
| flip | `boolean` | true |
| shift | `boolean` | true |
| padding | `number` | 8 |
| matchWidth | `boolean` | false |
| className | `string` | '' |
| id | `string` | — |
| role | `string` | — |
| ariaLabel | `string` | — |
| ariaMultiselectable | `boolean` | — |
| anchorPoint | `{ x: number; y: number }` | — |
| style | `CSSProperties` | — |
| children * | `ReactNode` | — |
