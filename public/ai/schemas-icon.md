# Icon (Schemas)

Icon schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/schemas-icon
- Markdown: /ai/schemas-icon.md
- Source: src/components/schemas/Icon.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schemas-icon
```

```tsx
import { Icon } from 'filament-ui-react/components/schemas/schemas-icon';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| name | `IconName` | — |
| alias | `string` | — |
| iconStyle | `HeroiconStyle` | — |
| size | `FilamentIconSize` | 'md' |
| className | `string` | '' |
