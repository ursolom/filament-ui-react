/**
 * Phase 7 QA — lazy Demo root. Store (with seed data) and
 * notification providers live in the Demo chunk so gallery routes
 * do not pay for them in the initial bundle.
 */

import { NotificationProvider } from '../components/notifications';
import { StoreProvider } from '../state/react';
import type { Navigate } from '../layout/router';
import { DemoApp } from './DemoApp';
import { buildSeedState } from './lib/seed';

export function DemoRoot({
  pathname,
  navigate,
}: {
  pathname: string;
  navigate: Navigate;
}) {
  return (
    <StoreProvider buildSeed={buildSeedState}>
      <NotificationProvider>
        <DemoApp pathname={pathname} navigate={navigate} />
      </NotificationProvider>
    </StoreProvider>
  );
}
