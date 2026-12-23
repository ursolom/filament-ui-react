# CreateRecordPage (Panels)

Create Record Page panel surface from the Filament panel system (pages, shell and record screens).

- Docs: /docs/components/create-record-page
- Markdown: /ai/create-record-page.md
- Source: src/components/panels/CreateRecordPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add create-record-page
```

```tsx
import { CreateRecordPage } from 'filament-ui-react/components/panels/create-record-page';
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
| redirectTo | `'list' \| 'edit' \| 'view' \| (string & {})` | — |
