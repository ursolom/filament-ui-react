# EditRecordPage (Panels)

Edit Record Page panel surface from the Filament panel system (pages, shell and record screens).

- Docs: /docs/components/edit-record-page
- Markdown: /ai/edit-record-page.md
- Source: src/components/panels/EditRecordPage.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add edit-record-page
```

```tsx
import { EditRecordPage } from 'filament-ui-react/components/panels/edit-record-page';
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
| record * | `Row` | — |
