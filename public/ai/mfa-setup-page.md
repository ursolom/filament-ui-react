# MfaSetupPage (Panels)

EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).

- Docs: /docs/components/mfa-setup-page
- Markdown: /ai/mfa-setup-page.md
- Source: src/components/panels/AuthPages.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add mfa-setup-page
```

```tsx
import { MfaSetupPage } from 'filament-ui-react/components/panels/mfa-setup-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| logo | `ReactNode` | — |
| heading | `ReactNode` | 'Set up two-factor authentication' |
| subheading | `ReactNode` | — |
| footer | `ReactNode` | — |
| error | `ReactNode` | — |
| errors | `AuthFieldErrors` | — |
| isSubmitting | `boolean` | — |
| provider | `PanelMfaProvider` | { kind: 'app' } |
| qrCode | `ReactNode` | — |
| secret | `string` | — |
| recoveryCodes | `string[]` | — |
| onSubmit | `(values: { code: string }) => void \| Promise<void>` | — |
| codeLength | `number` | 6 |
