# RecordFormPage (Panels)

Shared record-form frame for (CreateRecord) and footer widgets. The template owns the schema <Form> element; the `form` slot / children are field & schema fragments (Section, Grid, fields) — nesting a second <form> inside is invalid HTML.

- Docs: /docs/components/record-form-page
- Markdown: /ai/record-form-page.md
- Source: src/components/panels/RecordFormPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add record-form-page
```

```tsx
import { RecordFormPage } from 'filament-ui-react/components/panels/record-form-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| form | `ReactNode` | — |
| children | `ReactNode` | — |
| wizardSteps | `WizardStepDefinition[]` | — |
| wizardSkippable | `boolean` | — |
| onSubmit | `(options: { createAnother: boolean; redirectTo?: string; }) => void \| Promise<void>` | — |
| onRedirect | `(redirectTo: string) => void` | — |
| redirectTo | `string` | — |
| submitLabel | `string` | — |
| cancelLabel | `string` | — |
| onCancel | `() => void` | — |
| createAnother | `boolean` | — |
| createAnotherLabel | `string` | — |
| footerActions | `ReactNode` | — |
| errors | `string[]` | — |
| isDirty | `boolean` | — |
| unsavedChangesAlert | `boolean` | — |
| isSubmitting | `boolean` | — |
| successNotificationTitle | `string` | — |
| relationManagers | `ReactNode` | — |
