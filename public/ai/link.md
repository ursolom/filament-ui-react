# Link (Primitives)

Inline action link (a default, button optional). Underline appears only on hover/focus; focus uses currentColor outline. Supports sizes xs-xl (text caps at sm), weights thin-black, icon, badge, loading, disabled.

- Docs: /docs/components/link
- Markdown: /ai/link.md
- Source: src/components/primitives/Link.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add link
```

```tsx
import { Link } from 'filament-ui-react/components/primitives/link';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| href | `string` | — |
| target | `string` | — |
| tag | `'a' \| 'button'` | — |
| type | `'button' \| 'submit' \| 'reset'` | 'button' |
| color | `FilamentColor` | 'primary' |
| size | `LinkSize` | 'md' |
| weight | `LinkWeight` | — |
| icon | `IconName` | — |
| iconPosition | `'before' \| 'after'` | 'before' |
| iconSize | `FilamentIconSize` | — |
| badge | `ReactNode` | — |
| disabled | `boolean` | false |
| loading | `boolean` | false |
| labelSrOnly | `boolean` | false |
| tooltip | `string` | — |
| onClick | `MouseEventHandler<HTMLElement>` | — |
| className | `string` | '' |
| children * | `ReactNode` | — |
