/** Edit-profile page shared by both panels. */

import { EditProfilePage } from '../../components/panels';
import { type Navigate } from '../../layout';
import { sessionUser } from '../../state/selectors';
import { type DemoCtx } from '../types';

export function EditProfileRoute({ ctx, navigate }: { ctx: DemoCtx; navigate: Navigate }) {
  const user = sessionUser(ctx.state);
  return (
    <EditProfilePage
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '' }}
      onSubmit={(values) => {
        if (user) {
          ctx.store.update('users', user.id, {
            name: values.name,
            email: values.email,
          });
        }
        ctx.toast({ title: 'Profile saved', status: 'success' });
        navigate('/admin');
      }}
    />
  );
}
