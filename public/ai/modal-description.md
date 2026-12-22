# ModalDescription (Primitives)

Verbatim port of modal.js acquireScrollLock/releaseScrollLock.

- Docs: /docs/components/modal-description
- Markdown: /ai/modal-description.md
- Source: src/components/primitives/Modal.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add modal-description
```

```tsx
import { ModalDescription } from 'filament-ui-react/components/primitives/modal-description';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| id | `string` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
