# RequestPasswordResetPage (Panels)

EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).

- Docs: /docs/components/request-password-reset-page
- Markdown: /ai/request-password-reset-page.md
- Source: src/components/panels/AuthPages.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add request-password-reset-page
```

```tsx
import { RequestPasswordResetPage } from 'filament-ui-react/components/panels/request-password-reset-page';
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
| onSubmit | `(values: { email: string }) => void \| Promise<void>` | — |
| loginUrl | `string` | — |
| sent | `boolean` | — |
| sentMessage | `ReactNode` | — |
