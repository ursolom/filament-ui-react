# Actions (Schemas)

Actions schema layout component for composing forms, infolists and page content.

- Docs: /docs/components/schemas-actions
- Markdown: /ai/schemas-actions.md
- Source: src/components/schemas/Actions.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add schemas-actions
```

```tsx
import { Actions } from 'filament-ui-react/components/schemas/schemas-actions';
```

Styles: import tokens + the schemas sheet once (see /llms.txt).

## Backend wiring

Layout/state container inside <Schema>: fields bind to schema state by name; submit the whole state object via <Form endpoint|submit> or useForm().

## Props

| Prop | Type | Default |
| --- | --- | --- |
| alignment | `ActionsAlignment` | 'start' |
| fullWidth | `boolean` | false |
| className | `string` | '' |
| children | `ReactNode` | — |
