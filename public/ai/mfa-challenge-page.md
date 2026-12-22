# MfaChallengePage (Panels)

EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).

- Docs: /docs/components/mfa-challenge-page
- Markdown: /ai/mfa-challenge-page.md
- Source: src/components/panels/AuthPages.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add mfa-challenge-page
```

```tsx
import { MfaChallengePage } from 'filament-ui-react/components/panels/mfa-challenge-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| logo | `ReactNode` | — |
| heading | `ReactNode` | 'Two-factor authentication' |
| subheading | `ReactNode` | — |
| footer | `ReactNode` | — |
| error | `ReactNode` | — |
| errors | `AuthFieldErrors` | — |
| isSubmitting | `boolean` | — |
| providers | `PanelMfaProvider[]` | [{ kind: 'app' }] |
| onSubmit | `(values: MfaChallengeValues) => void \| Promise<void>` | — |
| onResendCode | `() => void \| Promise<void>` | — |
| codeLength | `number` | 6 |
