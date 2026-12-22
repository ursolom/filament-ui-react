# ModalHeading (Primitives)

Verbatim port of modal.js acquireScrollLock/releaseScrollLock.

- Docs: /docs/components/modal-heading
- Markdown: /ai/modal-heading.md
- Source: src/components/primitives/Modal.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add modal-heading
```

```tsx
import { ModalHeading } from 'filament-ui-react/components/primitives/modal-heading';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| level | `'h1' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6'` | 'h2' |
| id | `string` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
