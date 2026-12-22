# Section (Schemas)

Section schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/schemas-section
- Markdown: /ai/schemas-section.md
- Source: src/components/schemas/Section.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schemas-section
```

```tsx
import { Section } from 'filament-ui-react/components/schemas/schemas-section';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| heading | `ReactNode` | — |
| headingAs | `'h1' \| 'h2' \| 'h3' \| 'h4'` | — |
| description | `ReactNode` | — |
| icon | `IconName` | — |
| iconColor | `FilamentColor` | — |
| iconSize | `FilamentIconSize` | — |
| afterHeader | `ReactNode` | — |
| footer | `ReactNode` | — |
| contained | `boolean` | true |
| aside | `boolean` | false |
| compact | `boolean` | false |
| secondary | `boolean` | false |
| divided | `boolean` | false |
| contentBefore | `boolean` | — |
| collapsible | `boolean` | false |
| collapsed | `boolean` | — |
| defaultCollapsed | `boolean` | — |
| onCollapsedChange | `(collapsed: boolean) => void` | — |
| persistCollapsed | `boolean` | — |
| persistId | `string` | — |
| children | `ReactNode` | — |
