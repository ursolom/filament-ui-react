# Icon (Primitives)

Icons resolve through a runtime registry that starts (almost) empty: every library module registers exactly the glyphs it hard-codes (generated blocks, scripts/generate-icon-registry.mjs), so importing Button no longer bundles ~100 Heroicons. Names a

- Docs: /docs/components/primitives-icon
- Markdown: /ai/primitives-icon.md
- Source: src/components/primitives/Icon.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add primitives-icon
```

```tsx
import { Icon } from 'filament-ui-react/components/primitives/primitives-icon';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| name | `IconName` | — |
| alias | `string` | — |
| iconStyle | `HeroiconStyle` | — |
| size | `FilamentIconSize` | 'md' |
| className | `string` | '' |
