/**
 * Error pages (403/404/419/500) in the simple layout, mirroring the
 * official panel error surface: status code, message, and a way back.
 */

import type { ReactNode } from 'react';
import { Button } from '../primitives/Button';
import { SimpleLayout } from './CustomPage';

const DEFAULT_MESSAGES: Record<number, { heading: string; description: string }> = {
  403: {
    heading: 'Forbidden',
    description: 'You do not have permission to access this page.',
  },
  404: {
    heading: 'Page not found',
    description: 'The page you are looking for could not be found.',
  },
  419: {
    heading: 'Page expired',
    description: 'Your session has expired. Please refresh and try again.',
  },
  500: {
    heading: 'Server error',
    description: 'Something went wrong on our end. Please try again later.',
  },
};

export interface ErrorPageProps {
  /** HTTP status code (default 404). */
  status?: number;
  heading?: ReactNode;
  description?: ReactNode;
  logo?: ReactNode;
  /** Back/home link (default '/'). Pass null to hide. */
  homeUrl?: string | null;
  homeLabel?: string;
  onHome?: () => void;
  showThemeSwitcher?: boolean;
  /** Render inside an existing panel shell instead of the standalone
   * simple layout (no nested main landmark, brand, or theme
   * switcher) — e.g. an unknown route caught by the panel router. */
  embedded?: boolean;
}

export function ErrorPage({
  status = 404,
  heading,
  description,
  logo,
  homeUrl = '/',
  homeLabel = 'Back to home',
  onHome,
  showThemeSwitcher,
  embedded = false,
}: ErrorPageProps) {
  const defaults = DEFAULT_MESSAGES[status] ?? {
    heading: 'Error',
    description: 'Something went wrong.',
  };
  const body = (
    <div className="fi-error-page">
      <p className="fi-error-page-status" aria-label={`Error ${status}`}>
        {status}
      </p>
      {(homeUrl || onHome) && (
        <Button href={homeUrl ?? undefined} onClick={onHome}>
          {homeLabel}
        </Button>
      )}
    </div>
  );
  if (embedded) {
    return (
      <div className="fi-error-page-embedded">
        <h1 className="fi-simple-header-heading fi-simple-heading">
          {heading ?? defaults.heading}
        </h1>
        <p className="fi-simple-header-subheading">
          {description ?? defaults.description}
        </p>
        {body}
      </div>
    );
  }
  return (
    <SimpleLayout
      logo={logo}
      showThemeSwitcher={showThemeSwitcher}
      heading={heading ?? defaults.heading}
      subheading={description ?? defaults.description}
    >
      {body}
    </SimpleLayout>
  );
}
