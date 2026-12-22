# Section (Primitives)

Section, SectionHeading & SectionDescription — shadow-sm, ring-1 ring-gray-950/5 dark:ring-white/10. footer border-t px-6 py-4 (compact px-4 py-2.5). contentBefore reverses order at md. using namespaced `filament:section:${persistId}:collapsed`.

- Docs: /docs/components/primitives-section
- Markdown: /ai/primitives-section.md
- Source: src/components/primitives/Section.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add primitives-section
```

```tsx
import { Section } from 'filament-ui-react/components/primitives/primitives-section';
```

Styles: import tokens + the primitives sheet once (see /llms.txt).

## Backend wiring

Presentational building block: props in, events out; no data fetching.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| heading | `ReactNode` | — |
| headingAs | `'h1' \| 'h2' \| 'h3' \| 'h4'` | 'h2' |
| description | `ReactNode` | — |
| icon | `IconName` | — |
| iconColor | `FilamentColor` | 'gray' |
| iconSize | `FilamentIconSize` | 'md' |
| afterHeader | `ReactNode` | — |
| footer | `ReactNode` | — |
| contained | `boolean` | true |
| aside | `boolean` | false |
| compact | `boolean` | false |
| secondary | `boolean` | false |
| divided | `boolean` | false |
| contentBefore | `boolean` | false |
| collapsible | `boolean` | false |
| collapsed | `boolean` | — |
| defaultCollapsed | `boolean` | false |
| onCollapsedChange | `(collapsed: boolean) => void` | — |
| persistCollapsed | `boolean` | false |
| persistId | `string` | — |
| children | `ReactNode` | — |
