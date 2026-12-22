# EditProfilePage (Panels)

EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).

- Docs: /docs/components/edit-profile-page
- Markdown: /ai/edit-profile-page.md
- Source: src/components/panels/AuthPages.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add edit-profile-page
```

```tsx
import { EditProfilePage } from 'filament-ui-react/components/panels/edit-profile-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| heading | `ReactNode` | 'Profile' |
| subheading | `ReactNode` | — |
| initialValues | `Partial<Pick<EditProfileValues, 'name' \| 'email'>>` | — |
| onSubmit | `(values: EditProfileValues) => void \| Promise<void>` | — |
| errors | `AuthFieldErrors` | — |
| summaryErrors | `string[]` | — |
| isSubmitting | `boolean` | — |
| form | `ReactNode` | — |
| multiFactorSection | `ReactNode` | — |
| footerSection | `ReactNode` | — |
| authorized | `boolean` | — |
