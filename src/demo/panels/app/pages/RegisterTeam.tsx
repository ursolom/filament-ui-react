/** RegisterTeam page for the app (tenancy) panel. */

import { useState } from 'react';
import { TextInput } from '../../../../components/forms';
import { Button } from '../../../../components/primitives';
import { Section } from '../../../../components/schemas/Section';
import { type Navigate } from '../../../../layout';
import { sessionUser } from '../../../../state/selectors';
import { AuthShell } from '../../../auth/AuthShell';
import { type DemoCtx } from '../../../types';

export function RegisterTeamPage({
  ctx,
  navigate,
}: {
  ctx: DemoCtx;
  navigate: Navigate;
}) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>();
  return (
    <AuthShell variant="production">
      <Section heading="New team">
        <form
          className="fi-demo-auth-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (!name.trim()) {
              setError('The name field is required.');
              return;
            }
            const team = ctx.store.create('teams', { name: name.trim() });
            const user = sessionUser(ctx.state);
            if (user) {
              ctx.store.update('users', user.id, {
                teamIds: [...user.teamIds, team.id],
              });
            }
            ctx.store.setSession({ panel: 'app', tenantId: team.id });
            navigate(`/app/${team.id}/settings`);
          }}
        >
          <TextInput
            name="name"
            label="Name"
            required
            value={name}
            onChange={(v) => setName(String(v ?? ''))}
            error={error}
          />
          <Button type="submit">Create team</Button>
        </form>
      </Section>
    </AuthShell>
  );
}
