# LoginPage (Panels)

EmailVerification/Profile/MFA) Register, RequestPasswordReset + ResetPassword, EmailVerificationPrompt, EditProfile (profile page), MFA setup/challenge (app TOTP + email providers). (register/login/password-reset cross-links).

- Docs: /docs/components/login-page
- Markdown: /ai/login-page.md
- Source: src/components/panels/AuthPages.tsx

## Install

```bash
npm install filament-ui-react
# or copy only this component + its dependencies:
npx filament-ui-react add login-page
```

```tsx
import { LoginPage } from 'filament-ui-react/components/panels/login-page';
```

Styles: import tokens + the panels sheet once (see /llms.txt).

## Backend wiring

Page/shell surfaces composed from tables, forms, infolists and actions; wire data through those components' adapters.

## Props

| Prop | Type | Default |
| --- | --- | --- |
| logo | `ReactNode` | — |
| heading | `ReactNode` | 'Sign in' |
| subheading | `ReactNode` | — |
| footer | `ReactNode` | — |
| error | `ReactNode` | — |
| errors | `AuthFieldErrors` | — |
| isSubmitting | `boolean` | — |
| initialValues | `Partial<LoginValues>` | — |
| onSubmit | `( values: LoginValues, ) => void \| LoginMfaChallengeResult \| Promise<void \| LoginMfaChallengeResult>` | — |
| mfaChallenge | `boolean` | — |
| mfaProviders | `PanelMfaProvider[]` | — |
| onMfaSubmit | `(values: MfaChallengeValues) => void \| Promise<void>` | — |
| rateLimited | `boolean` | false |
| rateLimitMessage | `ReactNode` | — |
| registerUrl | `string` | — |
| passwordResetUrl | `string` | — |
| showRemember | `boolean` | true |
