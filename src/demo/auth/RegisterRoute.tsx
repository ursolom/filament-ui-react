/** App-panel registration route. */

import { RegisterPage } from '../../components/panels';
import { type Navigate } from '../../layout';
import { type DemoCtx } from '../types';
import { AuthShell } from './AuthShell';

export function RegisterRoute({
  ctx,
  navigate,
}: {
  ctx: DemoCtx;
  navigate: Navigate;
}) {
  return (
    <AuthShell variant="production">
      <RegisterPage
        logo={<span className="fi-demo-auth-logo">filament</span>}
        loginUrl="/app/login"
        onSubmit={(values) => {
          const user = ctx.store.create('users', {
            name: values.name,
            email: values.email,
            emailVerifiedAt: null,
            password: null,
            rememberToken: null,
            teamIds: [],
          });
          ctx.store.setSession({ userId: user.id, panel: 'app', tenantId: null });
          navigate('/app/new');
        }}
      />
    </AuthShell>
  );
}
