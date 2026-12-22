# Avatar (Primitives)

Pure <img> wrapper with fixed square sizes (sm 24px, md 32px default, lg 40px) and circular (default) or rounded-md crop. No built-in initials fallback per spec &.

- Docs: /docs/components/avatar
- Markdown: /ai/avatar.md
- Source: src/components/primitives/Avatar.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add avatar
```

```tsx
import { Avatar } from 'filament-ui-react/components/primitives/avatar';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| src * | `string` | — |
| alt | `string` | '' |
| circular | `boolean` | true |
| size | `AvatarSize` | 'md' |
| className | `string` | '' |
