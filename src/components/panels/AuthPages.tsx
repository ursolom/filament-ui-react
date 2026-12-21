/**
 * PANEL-011 — Auth Pages (Login/Register/PasswordReset/
 * EmailVerification/Profile/MFA)
 *
 * Spec: 03-components/panels/auth-pages.md
 * §3 simple-layout auth screens: Login (with MFA challenge inline),
 * Register, RequestPasswordReset + ResetPassword,
 * EmailVerificationPrompt, EditProfile (profile page), MFA
 * setup/challenge (app TOTP + email providers).
 * §4 SimpleLayout: logo, heading, form card, footer links
 * (register/login/password-reset cross-links).
 * §5 form fields standard form components (email/password/remember
 * checkbox) — INFERRED; MFA one-time-code input for challenge,
 * recovery codes on setup — VERIFIED.
 * §6 panel toggles login/register/passwordReset/emailVerification/
 * profile/multiFactorAuthentication([...]); custom page classes
 * replace defaults (host swaps these components the same way).
 * §7 rate-limited login notification; validation errors; email
 * verification resend cooldown — verify.
 * §8 login authenticate() with MFA challenge branch; email change
 * verification flow (host backend contract).
 * §10 React translation: <SimpleLayout> + auth form routes; MFA
 * challenge step state machine.
 * Demo (§11): app panel registration+passwordReset+emailVerification+
 * tenantRegistration; both panels custom Login; MFA not enabled in
 * demo providers. Template only — no Demo screens (Phase 6).
 *
 * All handlers are host contracts (frontend-only; no auth backend is
 * invented). TODO-VERIFY: exact field labels/headings/copy and resend
 * cooldown duration — defaults below are plain English placeholders
 * the host can override via props, not claimed source values.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { Checkbox } from '../forms/Checkbox';
import { OneTimeCodeInput } from '../forms/OneTimeCodeInput';
import { Select } from '../forms/Select';
import { TextInput } from '../forms/TextInput';
import { Button } from '../primitives/Button';
import { Callout } from '../primitives/Callout';
import { Link } from '../primitives/Link';
import { SimpleLayout } from './CustomPage';
import { PanelPage, PageFormErrors } from './Page';
import type { PanelMfaProvider } from './types';

export type AuthFieldErrors = Record<string, string | string[]>;

interface AuthPageBaseProps {
  logo?: ReactNode;
  heading?: ReactNode;
  subheading?: ReactNode;
  /** Footer cross-links slot override (§4). */
  footer?: ReactNode;
  /** Summary error / rate-limit notification surface (§7). */
  error?: ReactNode;
  errors?: AuthFieldErrors;
  isSubmitting?: boolean;
}

function AuthForm({
  onSubmit,
  submitLabel,
  submitting,
  children,
}: {
  onSubmit: () => unknown;
  submitLabel: string;
  submitting: boolean;
  children?: ReactNode;
}) {
  return (
    <form
      className="fi-auth-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void onSubmit();
      }}
    >
      {children}
      <Button
        type="submit"
        loading={submitting}
        disabled={submitting}
        className="fi-auth-submit"
      >
        {submitLabel}
      </Button>
    </form>
  );
}

function useSubmitting(controlled?: boolean) {
  const [internal, setInternal] = useState(false);
  const run = async (handler?: () => unknown) => {
    setInternal(true);
    try {
      return await handler?.();
    } finally {
      setInternal(false);
    }
  };
  return { submitting: controlled ?? internal, run };
}

/* ------------------------------------------------------------------ */
/* Login (+ inline MFA challenge branch, §3/§8)                        */
/* ------------------------------------------------------------------ */

export interface LoginValues {
  email: string;
  password: string;
  remember: boolean;
}

/** Return from onSubmit to enter the inline MFA challenge step (§8). */
export interface LoginMfaChallengeResult {
  requiresMfa: true;
  providers?: PanelMfaProvider[];
}

export interface LoginPageProps extends AuthPageBaseProps {
  initialValues?: Partial<LoginValues>;
  onSubmit?: (
    values: LoginValues,
  ) => void | LoginMfaChallengeResult | Promise<void | LoginMfaChallengeResult>;
  /** Controlled MFA step; internal state machine used when omitted. */
  mfaChallenge?: boolean;
  mfaProviders?: PanelMfaProvider[];
  onMfaSubmit?: (values: MfaChallengeValues) => void | Promise<void>;
  /** Rate-limited state (§7) — renders a danger callout. */
  rateLimited?: boolean;
  rateLimitMessage?: ReactNode;
  registerUrl?: string;
  passwordResetUrl?: string;
  showRemember?: boolean;
}

export function LoginPage({
  logo,
  heading = 'Sign in',
  subheading,
  footer,
  error,
  errors,
  isSubmitting,
  initialValues,
  onSubmit,
  mfaChallenge,
  mfaProviders,
  onMfaSubmit,
  rateLimited = false,
  rateLimitMessage,
  registerUrl,
  passwordResetUrl,
  showRemember = true,
}: LoginPageProps) {
  const [email, setEmail] = useState(initialValues?.email ?? '');
  const [password, setPassword] = useState(initialValues?.password ?? '');
  const [remember, setRemember] = useState(initialValues?.remember ?? false);
  const [internalMfa, setInternalMfa] = useState(false);
  const [challengeProviders, setChallengeProviders] = useState<
    PanelMfaProvider[] | undefined
  >(undefined);
  const { submitting, run } = useSubmitting(isSubmitting);
  const showMfa = mfaChallenge ?? internalMfa;

  const submit = () =>
    run(async () => {
      const result = await onSubmit?.({ email, password, remember });
      if (result && result.requiresMfa) {
        setChallengeProviders(result.providers);
        setInternalMfa(true);
      }
    });

  if (showMfa) {
    return (
      <MfaChallengePage
        logo={logo}
        providers={challengeProviders ?? mfaProviders}
        onSubmit={onMfaSubmit}
        error={error}
        errors={errors}
        isSubmitting={isSubmitting}
        footer={footer}
      />
    );
  }

  return (
    <SimpleLayout
      logo={logo}
      heading={heading}
      subheading={subheading}
      footer={
        footer ??
        (registerUrl ? (
          <span>
            Don&apos;t have an account?{' '}
            <Link href={registerUrl}>Sign up</Link>
          </span>
        ) : undefined)
      }
    >
      {rateLimited && (
        <Callout color="danger" icon="o-exclamation-circle">
          {rateLimitMessage ??
            'Too many login attempts. Please try again later.'}
        </Callout>
      )}
      {error && (
        <Callout color="danger" icon="o-exclamation-circle">
          {error}
        </Callout>
      )}
      <AuthForm onSubmit={submit} submitLabel="Sign in" submitting={submitting}>
        <TextInput
          name="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(value) => setEmail(String(value ?? ''))}
          autoComplete="email"
          required
          requiredDescription="Required"
          autofocus
          error={errors?.email}
        />
        <TextInput
          name="password"
          label="Password"
          type="password"
          value={password}
          onChange={(value) => setPassword(String(value ?? ''))}
          autoComplete="current-password"
          revealable
          required
          requiredDescription="Required"
          error={errors?.password}
          hint={
            passwordResetUrl ? (
              <Link href={passwordResetUrl} size="sm">
                Forgot your password?
              </Link>
            ) : undefined
          }
        />
        {showRemember && (
          <Checkbox
            name="remember"
            label="Remember me"
            checked={remember}
            onChange={setRemember}
          />
        )}
      </AuthForm>
    </SimpleLayout>
  );
}

/* ------------------------------------------------------------------ */
/* Register                                                            */
/* ------------------------------------------------------------------ */

export interface RegisterValues {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}

export interface RegisterPageProps extends AuthPageBaseProps {
  initialValues?: Partial<RegisterValues>;
  onSubmit?: (values: RegisterValues) => void | Promise<void>;
  loginUrl?: string;
}

export function RegisterPage({
  logo,
  heading = 'Sign up',
  subheading,
  footer,
  error,
  errors,
  isSubmitting,
  initialValues,
  onSubmit,
  loginUrl,
}: RegisterPageProps) {
  const [values, setValues] = useState<RegisterValues>({
    name: initialValues?.name ?? '',
    email: initialValues?.email ?? '',
    password: '',
    passwordConfirmation: '',
  });
  const { submitting, run } = useSubmitting(isSubmitting);
  const set = (patch: Partial<RegisterValues>) =>
    setValues((prev) => ({ ...prev, ...patch }));

  return (
    <SimpleLayout
      logo={logo}
      heading={heading}
      subheading={subheading}
      footer={
        footer ??
        (loginUrl ? (
          <span>
            Already have an account? <Link href={loginUrl}>Sign in</Link>
          </span>
        ) : undefined)
      }
    >
      {error && (
        <Callout color="danger" icon="o-exclamation-circle">
          {error}
        </Callout>
      )}
      <AuthForm
        onSubmit={() => run(() => onSubmit?.(values))}
        submitLabel="Sign up"
        submitting={submitting}
      >
        <TextInput
          name="name"
          label="Name"
          value={values.name}
          onChange={(value) => set({ name: String(value ?? '') })}
          autoComplete="name"
          required
          requiredDescription="Required"
          autofocus
          error={errors?.name}
        />
        <TextInput
          name="email"
          label="Email"
          type="email"
          value={values.email}
          onChange={(value) => set({ email: String(value ?? '') })}
          autoComplete="email"
          required
          error={errors?.email}
        />
        <TextInput
          name="password"
          label="Password"
          type="password"
          value={values.password}
          onChange={(value) => set({ password: String(value ?? '') })}
          autoComplete="new-password"
          revealable
          required
          requiredDescription="Required"
          error={errors?.password}
        />
        <TextInput
          name="passwordConfirmation"
          label="Confirm password"
          type="password"
          value={values.passwordConfirmation}
          onChange={(value) =>
            set({ passwordConfirmation: String(value ?? '') })
          }
          autoComplete="new-password"
          revealable
          required
          requiredDescription="Required"
          error={errors?.passwordConfirmation}
        />
      </AuthForm>
    </SimpleLayout>
  );
}

/* ------------------------------------------------------------------ */
/* Password reset: request + reset                                     */
/* ------------------------------------------------------------------ */

export interface RequestPasswordResetPageProps extends AuthPageBaseProps {
  initialEmail?: string;
  onSubmit?: (values: { email: string }) => void | Promise<void>;
  loginUrl?: string;
  /** Controlled sent state; internal state used when omitted. */
  sent?: boolean;
  sentMessage?: ReactNode;
}

export function RequestPasswordResetPage({
  logo,
  heading = 'Reset your password',
  subheading,
  footer,
  error,
  errors,
  isSubmitting,
  initialEmail = '',
  onSubmit,
  loginUrl,
  sent,
  sentMessage,
}: RequestPasswordResetPageProps) {
  const [email, setEmail] = useState(initialEmail);
  const [internalSent, setInternalSent] = useState(false);
  const { submitting, run } = useSubmitting(isSubmitting);
  const showSent = sent ?? internalSent;

  return (
    <SimpleLayout
      logo={logo}
      heading={heading}
      subheading={subheading}
      footer={
        footer ??
        (loginUrl ? (
          <span>
            Remember your password? <Link href={loginUrl}>Sign in</Link>
          </span>
        ) : undefined)
      }
    >
      {error && (
        <Callout color="danger" icon="o-exclamation-circle">
          {error}
        </Callout>
      )}
      {showSent ? (
        <Callout color="success" icon="o-check-circle">
          {sentMessage ??
            'We have emailed your password reset link.'}
        </Callout>
      ) : (
        <AuthForm
          onSubmit={() =>
            run(async () => {
              await onSubmit?.({ email });
              setInternalSent(true);
            })
          }
          submitLabel="Send password reset link"
          submitting={submitting}
        >
          <TextInput
            name="email"
            label="Email"
            type="email"
            value={email}
            onChange={(value) => setEmail(String(value ?? ''))}
            autoComplete="email"
            required
            autofocus
            error={errors?.email}
          />
        </AuthForm>
      )}
    </SimpleLayout>
  );
}

export interface ResetPasswordValues {
  email: string;
  password: string;
  passwordConfirmation: string;
}

export interface ResetPasswordPageProps extends AuthPageBaseProps {
  initialEmail?: string;
  onSubmit?: (values: ResetPasswordValues) => void | Promise<void>;
  loginUrl?: string;
}

export function ResetPasswordPage({
  logo,
  heading = 'Reset your password',
  subheading,
  footer,
  error,
  errors,
  isSubmitting,
  initialEmail = '',
  onSubmit,
  loginUrl,
}: ResetPasswordPageProps) {
  const [values, setValues] = useState<ResetPasswordValues>({
    email: initialEmail,
    password: '',
    passwordConfirmation: '',
  });
  const { submitting, run } = useSubmitting(isSubmitting);
  const set = (patch: Partial<ResetPasswordValues>) =>
    setValues((prev) => ({ ...prev, ...patch }));

  return (
    <SimpleLayout
      logo={logo}
      heading={heading}
      subheading={subheading}
      footer={
        footer ??
        (loginUrl ? (
          <span>
            Remember your password? <Link href={loginUrl}>Sign in</Link>
          </span>
        ) : undefined)
      }
    >
      {error && (
        <Callout color="danger" icon="o-exclamation-circle">
          {error}
        </Callout>
      )}
      <AuthForm
        onSubmit={() => run(() => onSubmit?.(values))}
        submitLabel="Reset password"
        submitting={submitting}
      >
        <TextInput
          name="email"
          label="Email"
          type="email"
          value={values.email}
          onChange={(value) => set({ email: String(value ?? '') })}
          autoComplete="email"
          required
          error={errors?.email}
        />
        <TextInput
          name="password"
          label="Password"
          type="password"
          value={values.password}
          onChange={(value) => set({ password: String(value ?? '') })}
          autoComplete="new-password"
          revealable
          required
          requiredDescription="Required"
          autofocus
          error={errors?.password}
        />
        <TextInput
          name="passwordConfirmation"
          label="Confirm password"
          type="password"
          value={values.passwordConfirmation}
          onChange={(value) =>
            set({ passwordConfirmation: String(value ?? '') })
          }
          autoComplete="new-password"
          revealable
          required
          requiredDescription="Required"
          error={errors?.passwordConfirmation}
        />
      </AuthForm>
    </SimpleLayout>
  );
}

/* ------------------------------------------------------------------ */
/* Email verification prompt                                           */
/* ------------------------------------------------------------------ */

export interface EmailVerificationPromptPageProps
  extends AuthPageBaseProps {
  email?: string;
  onResend?: () => void | Promise<void>;
  /**
   * Resend cooldown seconds (§7 — TODO-VERIFY duration; no default is
   * invented, so the button stays enabled unless the host sets this).
   */
  resendCooldownSeconds?: number;
  logoutUrl?: string;
  onLogout?: () => void;
}

export function EmailVerificationPromptPage({
  logo,
  heading = 'Verify your email address',
  subheading,
  footer,
  error,
  isSubmitting,
  email,
  onResend,
  resendCooldownSeconds,
  logoutUrl,
  onLogout,
}: EmailVerificationPromptPageProps) {
  const [cooldown, setCooldown] = useState(0);
  const [resent, setResent] = useState(false);
  const { submitting, run } = useSubmitting(isSubmitting);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(
      () => setCooldown((value) => value - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  const resend = () =>
    run(async () => {
      await onResend?.();
      setResent(true);
      if (resendCooldownSeconds) setCooldown(resendCooldownSeconds);
    });

  return (
    <SimpleLayout
      logo={logo}
      heading={heading}
      subheading={
        subheading ??
        (email
          ? `We sent a verification link to ${email}.`
          : 'We sent you a verification link.')
      }
      footer={
        footer ??
        (logoutUrl || onLogout ? (
          <Link href={logoutUrl} onClick={onLogout}>
            Sign out
          </Link>
        ) : undefined)
      }
    >
      {error && (
        <Callout color="danger" icon="o-exclamation-circle">
          {error}
        </Callout>
      )}
      {resent && (
        <Callout color="success" icon="o-check-circle">
          A new verification link has been sent.
        </Callout>
      )}
      <div className="fi-auth-form">
        <Button
          loading={submitting}
          disabled={submitting || cooldown > 0}
          onClick={() => void resend()}
          className="fi-auth-submit"
        >
          {cooldown > 0
            ? `Resend verification email (${cooldown}s)`
            : 'Resend verification email'}
        </Button>
      </div>
    </SimpleLayout>
  );
}

/* ------------------------------------------------------------------ */
/* Edit profile (inside the panel shell, not simple layout)            */
/* ------------------------------------------------------------------ */

export interface EditProfileValues {
  name: string;
  email: string;
  currentPassword: string;
  password: string;
  passwordConfirmation: string;
}

export interface EditProfilePageProps {
  heading?: ReactNode;
  subheading?: ReactNode;
  initialValues?: Partial<Pick<EditProfileValues, 'name' | 'email'>>;
  onSubmit?: (values: EditProfileValues) => void | Promise<void>;
  errors?: AuthFieldErrors;
  summaryErrors?: string[];
  isSubmitting?: boolean;
  /** Custom form slot replacing the default fields. */
  form?: ReactNode;
  /** MFA management section slot (providers setup/disable). */
  multiFactorSection?: ReactNode;
  /** Danger-zone slot (e.g. delete account) — host-defined. */
  footerSection?: ReactNode;
  authorized?: boolean;
}

export function EditProfilePage({
  heading = 'Profile',
  subheading,
  initialValues,
  onSubmit,
  errors,
  summaryErrors,
  isSubmitting,
  form,
  multiFactorSection,
  footerSection,
  authorized,
}: EditProfilePageProps) {
  const [values, setValues] = useState<EditProfileValues>({
    name: initialValues?.name ?? '',
    email: initialValues?.email ?? '',
    currentPassword: '',
    password: '',
    passwordConfirmation: '',
  });
  const { submitting, run } = useSubmitting(isSubmitting);
  const set = (patch: Partial<EditProfileValues>) =>
    setValues((prev) => ({ ...prev, ...patch }));

  return (
    <PanelPage heading={heading} subheading={subheading} authorized={authorized}>
      <PageFormErrors errors={summaryErrors} />
      <form
        className="fi-auth-form fi-profile-form"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void run(() => onSubmit?.(values));
        }}
      >
        {form ?? (
          <>
            <TextInput
              name="name"
              label="Name"
              value={values.name}
              onChange={(value) => set({ name: String(value ?? '') })}
              autoComplete="name"
              required
              error={errors?.name}
            />
            <TextInput
              name="email"
              label="Email"
              type="email"
              value={values.email}
              onChange={(value) => set({ email: String(value ?? '') })}
              autoComplete="email"
              required
              error={errors?.email}
            />
            <TextInput
              name="currentPassword"
              label="Current password"
              type="password"
              value={values.currentPassword}
              onChange={(value) =>
                set({ currentPassword: String(value ?? '') })
              }
              autoComplete="current-password"
              revealable
              error={errors?.currentPassword}
            />
            <TextInput
              name="password"
              label="New password"
              type="password"
              value={values.password}
              onChange={(value) => set({ password: String(value ?? '') })}
              autoComplete="new-password"
              revealable
              error={errors?.password}
            />
            <TextInput
              name="passwordConfirmation"
              label="Confirm new password"
              type="password"
              value={values.passwordConfirmation}
              onChange={(value) =>
                set({ passwordConfirmation: String(value ?? '') })
              }
              autoComplete="new-password"
              revealable
              error={errors?.passwordConfirmation}
            />
          </>
        )}
        <div className="fi-record-form-actions">
          <Button type="submit" loading={submitting} disabled={submitting}>
            Save changes
          </Button>
        </div>
      </form>
      {multiFactorSection}
      {footerSection}
    </PanelPage>
  );
}

/* ------------------------------------------------------------------ */
/* MFA challenge + setup (§3/§5)                                       */
/* ------------------------------------------------------------------ */

export interface MfaChallengeValues {
  provider: PanelMfaProvider['kind'];
  code: string;
  /** True when the user switched to a recovery code. */
  recovery: boolean;
}

export interface MfaChallengePageProps extends AuthPageBaseProps {
  providers?: PanelMfaProvider[];
  onSubmit?: (values: MfaChallengeValues) => void | Promise<void>;
  /** Email provider: request a fresh code. */
  onResendCode?: () => void | Promise<void>;
  codeLength?: number;
}

export function MfaChallengePage({
  logo,
  heading = 'Two-factor authentication',
  subheading,
  footer,
  error,
  errors,
  isSubmitting,
  providers = [{ kind: 'app' }],
  onSubmit,
  onResendCode,
  codeLength = 6,
}: MfaChallengePageProps) {
  const [provider, setProvider] = useState<PanelMfaProvider['kind']>(
    providers[0]?.kind ?? 'app',
  );
  const [code, setCode] = useState('');
  const [recovery, setRecovery] = useState(false);
  const { submitting, run } = useSubmitting(isSubmitting);

  return (
    <SimpleLayout
      logo={logo}
      heading={heading}
      subheading={
        subheading ??
        (provider === 'email'
          ? 'Enter the code we emailed you.'
          : 'Enter the code from your authenticator app.')
      }
      footer={footer}
    >
      {error && (
        <Callout color="danger" icon="o-exclamation-circle">
          {error}
        </Callout>
      )}
      <AuthForm
        onSubmit={() =>
          run(() => onSubmit?.({ provider, code, recovery }))
        }
        submitLabel="Verify"
        submitting={submitting}
      >
        {providers.length > 1 && (
          <Select
            name="provider"
            label="Method"
            value={provider}
            onChange={(value) =>
              setProvider(value as PanelMfaProvider['kind'])
            }
            options={providers.map((entry) => ({
              value: entry.kind,
              label:
                entry.label ??
                (entry.kind === 'email'
                  ? 'Email code'
                  : 'Authenticator app'),
            }))}
          />
        )}
        {recovery ? (
          <TextInput
            name="recoveryCode"
            label="Recovery code"
            value={code}
            onChange={(value) => setCode(String(value ?? ''))}
            autoComplete="one-time-code"
            required
            autofocus
            error={errors?.code}
          />
        ) : (
          <OneTimeCodeInput
            name="code"
            label="Authentication code"
            value={code}
            onChange={setCode}
            length={codeLength}
            required
            autofocus
            error={errors?.code}
          />
        )}
        <div className="fi-auth-links">
          <Link
            tag="button"
            type="button"
            size="sm"
            onClick={() => {
              setRecovery((value) => !value);
              setCode('');
            }}
          >
            {recovery
              ? 'Use an authentication code instead'
              : 'Use a recovery code instead'}
          </Link>
          {provider === 'email' && onResendCode && (
            <Link
              tag="button"
              type="button"
              size="sm"
              onClick={() => void onResendCode()}
            >
              Resend code
            </Link>
          )}
        </div>
      </AuthForm>
    </SimpleLayout>
  );
}

export interface MfaSetupPageProps extends AuthPageBaseProps {
  provider?: PanelMfaProvider;
  /** QR code node for app TOTP enrollment (host-generated). */
  qrCode?: ReactNode;
  /** Manual-entry secret (host-generated). */
  secret?: string;
  /** Recovery codes shown on setup (§5 VERIFIED). */
  recoveryCodes?: string[];
  onSubmit?: (values: { code: string }) => void | Promise<void>;
  codeLength?: number;
}

/**
 * SetUpRequiredMultiFactorAuthentication surface (§3): enroll a
 * provider, confirm with a one-time code, store recovery codes.
 * TODO-VERIFY: exact setup step order/copy in original page.
 */
export function MfaSetupPage({
  logo,
  heading = 'Set up two-factor authentication',
  subheading,
  footer,
  error,
  errors,
  isSubmitting,
  provider = { kind: 'app' },
  qrCode,
  secret,
  recoveryCodes,
  onSubmit,
  codeLength = 6,
}: MfaSetupPageProps) {
  const [code, setCode] = useState('');
  const { submitting, run } = useSubmitting(isSubmitting);

  return (
    <SimpleLayout
      logo={logo}
      heading={heading}
      subheading={
        subheading ??
        (provider.kind === 'email'
          ? 'Confirm the code we emailed you to enable email authentication.'
          : 'Scan the QR code with your authenticator app, then enter the code it shows.')
      }
      footer={footer}
    >
      {error && (
        <Callout color="danger" icon="o-exclamation-circle">
          {error}
        </Callout>
      )}
      {qrCode && <div className="fi-mfa-qr">{qrCode}</div>}
      {secret && (
        <p className="fi-mfa-secret">
          Setup key: <code>{secret}</code>
        </p>
      )}
      {recoveryCodes && recoveryCodes.length > 0 && (
        <div className="fi-mfa-recovery">
          <p className="fi-mfa-recovery-heading">
            Store these recovery codes somewhere safe:
          </p>
          <ul className="fi-mfa-recovery-list">
            {recoveryCodes.map((recoveryCode) => (
              <li key={recoveryCode}>
                <code>{recoveryCode}</code>
              </li>
            ))}
          </ul>
        </div>
      )}
      <AuthForm
        onSubmit={() => run(() => onSubmit?.({ code }))}
        submitLabel="Confirm"
        submitting={submitting}
      >
        <OneTimeCodeInput
          name="code"
          label="Authentication code"
          value={code}
          onChange={setCode}
          length={codeLength}
          required
          requiredDescription="Required"
          autofocus
          error={errors?.code}
        />
      </AuthForm>
    </SimpleLayout>
  );
}
