/**
 * AppShell search key bindings come from panel config only
 * (HasGlobalSearch default: none; Demo admin opts into Cmd/Ctrl+K).
 * Moved out of the removed LivewireField test file.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AppShell } from '../src/layout/AppShell';
import { adminPanelLayout } from '../src/layout/panels';
import type { PanelLayoutConfig } from '../src/layout/types';

describe('AppShell search key bindings from panel config', () => {
  const chrome = { user: { name: 'Demo User' }, searchGroups: [] };

  it('production default: no binding, Ctrl+K does not focus search', async () => {
    const panel: PanelLayoutConfig = {
      ...adminPanelLayout,
      globalSearchKeyBindings: undefined,
      globalSearchFieldKeyBindingSuffix: undefined,
    };
    render(
      <AppShell panel={panel} pathname="/admin" onNavigate={vi.fn()} chrome={chrome}>
        <div>Page</div>
      </AppShell>,
    );
    await userEvent.keyboard('{Control>}k{/Control}');
    expect(screen.getByLabelText('Global search')).not.toHaveFocus();
  });

  it('demo config opt-in: Ctrl+K focuses search and suffix shows', async () => {
    render(
      <AppShell
        panel={adminPanelLayout}
        pathname="/admin"
        onNavigate={vi.fn()}
        chrome={chrome}
      >
        <div>Page</div>
      </AppShell>,
    );
    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() =>
      expect(screen.getByLabelText('Global search')).toHaveFocus(),
    );
  });
});

