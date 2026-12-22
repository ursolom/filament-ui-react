# ResetPasswordPage (Panels)

EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).

- Docs: /docs/components/reset-password-page
- Markdown: /ai/reset-password-page.md
- Source: src/components/panels/AuthPages.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add reset-password-page
```

```tsx
import { ResetPasswordPage } from 'filament-ui-react/components/panels/reset-password-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| logo | `ReactNode` | — |
| heading | `ReactNode` | 'Reset your password' |
| subheading | `ReactNode` | — |
| footer | `ReactNode` | — |
| error | `ReactNode` | — |
| errors | `AuthFieldErrors` | — |
| isSubmitting | `boolean` | — |
| initialEmail | `string` | '' |
| onSubmit | `(values: ResetPasswordValues) => void \| Promise<void>` | — |
| loginUrl | `string` | — |
