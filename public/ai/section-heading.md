# SectionHeading (Primitives)

Section, SectionHeading & SectionDescription — shadow-sm, ring-1 ring-gray-950/5 dark:ring-white/10. footer border-t px-6 py-4 (compact px-4 py-2.5). contentBefore reverses order at md. using namespaced `filament:section:${persistId}:collapsed`.

- Docs: /docs/components/section-heading
- Markdown: /ai/section-heading.md
- Source: src/components/primitives/Section.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add section-heading
```

```tsx
import { SectionHeading } from 'filament-ui-react/components/primitives/section-heading';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| level | `'h1' \| 'h2' \| 'h3' \| 'h4' \| 'h5' \| 'h6'` | 'h2' |
| className | `string` | '' |
| children * | `ReactNode` | — |
