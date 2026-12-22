# SmoothCaret (Forms)

Wraps a single <input>/<textarea> (or the Input primitive) and overlays the gliding caret in Smooth mode.

- Docs: /docs/components/smooth-caret
- Markdown: /ai/smooth-caret.md
- Source: src/components/forms/SmoothCaret.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add smooth-caret
```

```tsx
import { SmoothCaret } from 'filament-ui-react/components/forms/smooth-caret';
```

Styles: import tokens + the forms sheet once (see /llms.txt).

## Backend wiring

Controlled field: value + onChange owned by you (or schema-bound by name inside <Schema> for TextInput/Textarea). Load the record, map the API field into state, submit state back; server validation errors go to the error prop (or schema errors via Form/useForm).

## Props

| Prop | Type | Default |
| --- | --- | --- |
| children * | `ReactNode` | — |
