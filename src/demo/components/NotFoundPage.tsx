/** Panel 404 page. */

import { Button } from '../../components/primitives';
import { Section } from '../../components/schemas/Section';
import { type Navigate } from '../../layout';

export function NotFoundPage({
  navigate,
  backHref,
  backLabel,
}: {
  navigate: Navigate;
  backHref: string;
  backLabel: string;
}) {
  return (
    <Section heading="Page not found">
      <p>The page you are looking for does not exist.</p>
      <Button onClick={() => navigate(backHref)}>{backLabel}</Button>
    </Section>
  );
}
