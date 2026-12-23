# Modal (Primitives)

Verbatim port of modal.js acquireScrollLock/releaseScrollLock.

- Docs: /docs/components/modal
- Markdown: /ai/modal.md
- Source: src/components/primitives/Modal.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add modal
```

```tsx
import { Modal } from 'filament-ui-react/components/primitives/modal';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| open * | `boolean` | — |
| onClose * | `() => void` | — |
| width | `ModalWidth` | 'sm' |
| slideOver | `boolean` | false |
| slideOverPosition | `'start' \| 'end'` | 'end' |
| alignment | `ModalAlignment` | 'start' |
| heading | `ReactNode` | — |
| description | `ReactNode` | — |
| eyebrow | `ReactNode` | — |
| header | `ReactNode` | — |
| icon | `IconName` | — |
| iconColor | `FilamentColor` | 'primary' |
| footer | `ReactNode` | — |
| footerSlot | `ReactNode` | — |
| footerActionsAlignment | `ModalFooterAlignment` | 'start' |
| stickyHeader | `boolean` | false |
| stickyFooter | `boolean` | false |
| closeButton | `boolean` | true |
| closeByClickingAway | `boolean` | true |
| closeByEscaping | `boolean` | true |
| autofocus | `boolean \| 'window'` | true |
| alert | `boolean` | false |
| clickThrough | `boolean` | false |
| restoresFocus | `boolean` | true |
| id | `string` | — |
| ariaLabelledBy | `string` | — |
| ariaLabel | `string` | — |
| contentClassName | `string` | '' |
| trigger | `ReactNode` | — |
| children | `ReactNode` | — |
