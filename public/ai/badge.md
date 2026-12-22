# Badge (Primitives)

Polymorphic label/link/button (span default, a when href, button when tag='button'). Supports color (default 'primary'), size (xs | sm | md), icon before/after, loading state swap, wrap toggle, disabled state, tooltip (title), and delete button.

- Docs: /docs/components/badge
- Markdown: /ai/badge.md
- Source: src/components/primitives/Badge.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add badge
```

```tsx
import { Badge } from 'filament-ui-react/components/primitives/badge';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| color | `FilamentColor` | 'primary' |
| size | `BadgeSize` | 'md' |
| tag | `'span' \| 'a' \| 'button'` | — |
| icon | `IconName` | — |
| iconPosition | `'before' \| 'after'` | 'before' |
| iconSize | `FilamentIconSize` | 'sm' |
| href | `string` | — |
| target | `string` | — |
| type | `'button' \| 'submit' \| 'reset'` | 'button' |
| disabled | `boolean` | false |
| loading | `boolean` | false |
| wrap | `boolean` | false |
| onDelete | `MouseEventHandler<HTMLButtonElement>` | — |
| deleteLabel | `string` | 'Remove' |
| tooltip | `string` | — |
| onClick | `MouseEventHandler<HTMLElement>` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
