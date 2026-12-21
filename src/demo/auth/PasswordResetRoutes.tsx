/** App-panel password reset routes. */

import {
  RequestPasswordResetPage,
  ResetPasswordPage,
} from '../../components/panels';
import { type Navigate } from '../../layout';
import { AuthShell } from './AuthShell';

export function RequestPasswordResetRoute() {
  return (
    <AuthShell variant="production">
      <RequestPasswordResetPage
        logo={<span className="fi-demo-auth-logo">filament</span>}
        loginUrl="/app/login"
        onSubmit={() => undefined}
      />
    </AuthShell>
  );
}

export function ResetPasswordRoute({ navigate }: { navigate: Navigate }) {
  return (
    <AuthShell variant="production">
      <ResetPasswordPage
        logo={<span className="fi-demo-auth-logo">filament</span>}
        loginUrl="/app/login"
        onSubmit={() => navigate('/app/login')}
      />
    </AuthShell>
  );
}
