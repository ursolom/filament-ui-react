/** Login route shared by the admin and app panels. */

import { useState } from 'react';
import { LoginPage } from '../../components/panels';
import { type Navigate } from '../../layout';
import { type DemoCtx } from '../types';
import { AuthShell } from './AuthShell';

/** Seeded demo account prefill (DEMO-PAGE-001, public demo credentials). */
const DEMO_LOGIN = {
  email: 'admin@filamentphp.com',
  password: 'demo.Filament@2021!',
  remember: true,
};

export function LoginRoute({
  ctx,
  panel,
  navigate,
  returnTo,
}: {
  ctx: DemoCtx;
  panel: 'admin' | 'app';
  navigate: Navigate;
  /** Deep link captured by the auth guard (FUNCTIONAL §1). */
  returnTo?: string;
}) {
  const [error, setError] = useState<string | undefined>();
  return (
    <AuthShell variant={panel === 'admin' ? 'demo' : 'production'}>
      <LoginPage
        logo={<span className="fi-demo-auth-logo">filament</span>}
        initialValues={DEMO_LOGIN}
        error={error}
        registerUrl={panel === 'app' ? '/app/register' : undefined}
        passwordResetUrl={panel === 'app' ? '/app/password-reset' : undefined}
        onSubmit={(values) => {
          const user = ctx
            .all('users')
            .find((u) => String(u.email).toLowerCase() === values.email.toLowerCase());
          if (!user || values.password !== DEMO_LOGIN.password) {
            setError('These credentials do not match our records.');
            return;
          }
          ctx.store.setSession({
            userId: user.id,
            panel,
            tenantId: ctx.state.session.tenantId,
          });
          if (returnTo) {
            navigate(returnTo);
          } else if (panel === 'admin') {
            navigate('/admin');
          } else {
            const teamIds = (user.teamIds as string[] | undefined) ?? [];
            navigate(teamIds.length ? `/app/${teamIds[0]}/settings` : '/app/new');
          }
        }}
      />
    </AuthShell>
  );
}
