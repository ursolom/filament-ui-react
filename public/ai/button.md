# Button (Primitives)

Polymorphic action button (button default, a when href, label for toggle-button).

- Docs: /docs/components/button
- Markdown: /ai/button.md
- Source: src/components/primitives/Button.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add button
```

```tsx
import { Button } from 'filament-ui-react/components/primitives/button';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| color | `FilamentColor` | 'primary' |
| outlined | `boolean` | false |
| size | `ButtonSize` | 'md' |
| icon | `IconName` | — |
| iconPosition | `'before' \| 'after'` | 'before' |
| iconSize | `FilamentIconSize` | — |
| badge | `ReactNode` | — |
| badgeColor | `FilamentColor` | 'primary' |
| href | `string` | — |
| target | `string` | — |
| tag | `'button' \| 'a' \| 'label'` | — |
| type | `'button' \| 'submit' \| 'reset'` | 'button' |
| form | `string` | — |
| htmlFor | `string` | — |
| disabled | `boolean` | false |
| loading | `boolean` | false |
| loadingIndicator | `boolean` | true |
| processing | `boolean` | false |
| pressed | `boolean` | — |
| tooltip | `string` | — |
| keyBindings | `string[]` | — |
| labeledFrom | `ButtonBreakpoint` | — |
| labelSrOnly | `boolean` | false |
| ariaLabel | `string` | — |
| onClick | `MouseEventHandler<HTMLElement>` | — |
| className | `string` | '' |
| children | `ReactNode` | — |
