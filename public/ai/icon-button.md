# IconButton (Primitives)

Icon-only action with generous hit area (xs 28px.. xl 44px, md 36px default) and CSS:has negative-margin optical alignment ladder. `label` is required for accessible naming per spec.

- Docs: /docs/components/icon-button
- Markdown: /ai/icon-button.md
- Source: src/components/primitives/IconButton.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add icon-button
```

```tsx
import { IconButton } from 'filament-ui-react/components/primitives/icon-button';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| icon * | `IconName` | — |
| label * | `string` | — |
| size | `IconButtonSize` | 'md' |
| iconSize | `FilamentIconSize` | 'md' |
| color | `FilamentColor` | 'gray' |
| badge | `ReactNode` | — |
| href | `string` | — |
| target | `string` | — |
| tag | `'button' \| 'a'` | — |
| type | `'button' \| 'submit' \| 'reset'` | 'button' |
| form | `string` | — |
| disabled | `boolean` | false |
| loading | `boolean` | false |
| loadingIndicator | `boolean` | true |
| tooltip | `string` | — |
| tabIndex | `number` | — |
| onClick | `MouseEventHandler<HTMLElement>` | — |
| className | `string` | '' |
