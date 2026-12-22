# PageFormErrors (Panels)

Inline validation-error summary (: validation errors inline).

- Docs: /docs/components/page-form-errors
- Markdown: /ai/page-form-errors.md
- Source: src/components/panels/Page.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add page-form-errors
```

```tsx
import { PageFormErrors } from 'filament-ui-react/components/panels/page-form-errors';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| errors | `string[]` | — |
