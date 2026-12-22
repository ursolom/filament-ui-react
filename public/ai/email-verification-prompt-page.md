# EmailVerificationPromptPage (Panels)

EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).

- Docs: /docs/components/email-verification-prompt-page
- Markdown: /ai/email-verification-prompt-page.md
- Source: src/components/panels/AuthPages.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add email-verification-prompt-page
```

```tsx
import { EmailVerificationPromptPage } from 'filament-ui-react/components/panels/email-verification-prompt-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| logo | `ReactNode` | — |
| heading | `ReactNode` | 'Verify your email address' |
| subheading | `ReactNode` | — |
| footer | `ReactNode` | — |
| error | `ReactNode` | — |
| errors | `AuthFieldErrors` | — |
| isSubmitting | `boolean` | — |
| email | `string` | — |
| onResend | `() => void \| Promise<void>` | — |
| resendCooldownSeconds | `number` | — |
| logoutUrl | `string` | — |
| onLogout | `() => void` | — |
