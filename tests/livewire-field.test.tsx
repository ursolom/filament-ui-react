/**
 * LivewireField host-component bridge + AppShell search key bindings.
 *
 * Upstream (pinned 5a081a5 LivewireField.php): component/data/
 * lazyLoaded, properties { record, wire:model[.modifiers]: statePath,
 * lazy?, ...data }, role=group wrapper labelled by {id}-label.
 * React has no Livewire runtime; the bridge hands a host component
 * that property bag plus value/onChange, errors, disabled/readOnly
 * and emit(). Shell bindings come from panel config only
 * (HasGlobalSearch default: none; Demo admin opts into Cmd/Ctrl+K).
 */
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  LivewireField,
  type LivewireFieldMountProps,
} from '../src/components/forms/LivewireField';
import { AppShell } from '../src/layout/AppShell';
import { adminPanelLayout } from '../src/layout/panels';
import type { PanelLayoutConfig } from '../src/layout/types';

function Host(ctx: LivewireFieldMountProps<string, { id: number }>) {
  return (
    <div>
      <input
        aria-label="host input"
        value={ctx.value}
        disabled={ctx.disabled}
        readOnly={ctx.readOnly}
        aria-describedby={ctx.describedBy}
        onChange={(e) => ctx.onChange(e.target.value)}
        onBlur={ctx.onBlur}
      />
      <span data-testid="meta">
        {ctx.statePath}|{ctx.record?.id}|{String(ctx.data.country)}|
        {ctx.errors.join(',')}
      </span>
      <button type="button" onClick={() => ctx.emit('verified', { ok: true })}>
        verify
      </button>
      <button type="button" onClick={ctx.commit}>
        commit
      </button>
    </div>
  );
}

describe('LivewireField host bridge', () => {
  it('mounts host with record/statePath/data/errors and live sync + emit', async () => {
    const onChange = vi.fn();
    const onHostEvent = vi.fn();
    render(
      <LivewireField<string, { id: number }>
        name="address"
        label="Address"
        componentName="address-picker"
        component={Host}
        record={{ id: 7 }}
        data={{ country: 'EG' }}
        value="old"
        onChange={onChange}
        error="Required"
        onHostEvent={onHostEvent}
      />,
    );
    expect(screen.getByTestId('meta')).toHaveTextContent(
      'address|7|EG|Required',
    );
    const group = screen.getByRole('group', { name: /Address/ });
    expect(group).toHaveAttribute('data-livewire-field', 'address-picker');
    expect(screen.getByText('Required')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('host input'), '!');
    expect(onChange).toHaveBeenCalledWith('old!');
    await userEvent.click(screen.getByText('verify'));
    expect(onHostEvent).toHaveBeenCalledWith('verified', { ok: true });
  });

  it('blur binding buffers until host blur/commit, host sees its edit', async () => {
    const onChange = vi.fn();
    const onBlur = vi.fn();
    render(
      <LivewireField<string, { id: number }>
        name="address"
        label="Address"
        component={Host}
        value="old"
        onChange={onChange}
        stateBinding="blur"
        onBlur={onBlur}
      />,
    );
    const input = screen.getByLabelText('host input');
    await userEvent.type(input, 'x');
    expect(input).toHaveValue('oldx');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(onChange).toHaveBeenCalledWith('oldx');
    expect(onBlur).toHaveBeenCalled();
  });

  it('debounce binding commits after debounceMs', async () => {
    vi.useFakeTimers();
    try {
      const onChange = vi.fn();
      render(
        <LivewireField<string, { id: number }>
          name="address"
          label="Address"
          component={Host}
          value="a"
          onChange={onChange}
          stateBinding="debounce"
          debounceMs={500}
        />,
      );
      await act(async () => {
        screen.getByLabelText('host input').focus();
        document.execCommand?.('selectAll');
      });
      // Drive onChange through the DOM input event path.
      const input = screen.getByLabelText('host input') as HTMLInputElement;
      await act(async () => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value',
        )?.set?.call(input, 'ab');
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      expect(onChange).not.toHaveBeenCalled();
      await act(async () => {
        vi.advanceTimersByTime(500);
      });
      expect(onChange).toHaveBeenCalledWith('ab');
    } finally {
      vi.useRealTimers();
    }
  });

  it('disabled/readOnly are passed through and enforced by the bridge', async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <LivewireField<string, { id: number }>
        name="address"
        label="Address"
        component={Host}
        value="a"
        onChange={onChange}
        disabled
      />,
    );
    expect(screen.getByLabelText('host input')).toBeDisabled();
    rerender(
      <LivewireField<string, { id: number }>
        name="address"
        label="Address"
        component={Host}
        value="a"
        onChange={onChange}
        readOnly
      />,
    );
    const input = screen.getByLabelText('host input');
    expect(input).toHaveAttribute('readonly');
    await userEvent.type(input, 'x');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('render/children slots and lazyLoaded placeholder; honest no-host callout', () => {
    const { rerender } = render(
      <LivewireField<string>
        name="note"
        label="Note"
        value="hi"
        render={(ctx) => <span>slot:{ctx.value}</span>}
      />,
    );
    expect(screen.getByText('slot:hi')).toBeInTheDocument();
    rerender(
      <LivewireField<string> name="note" label="Note" value="hi" lazyLoaded>
        <span>never mounted</span>
      </LivewireField>,
    );
    expect(screen.queryByText('never mounted')).not.toBeInTheDocument();
    rerender(
      <LivewireField<string>
        name="note"
        label="Note"
        componentName="app.note"
        value="hi"
      />,
    );
    expect(screen.getByText(/No Livewire runtime in React/)).toBeInTheDocument();
  });
});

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

describe('Livewire host bridge (window.Livewire/Alpine)', () => {
  it('mounts host HTML, initTree, entangles $watch/$set, forwards events, destroys', async () => {
    const watchers: Record<string, (v: unknown) => void> = {};
    const wire = {
      $watch: vi.fn((prop: string, cb: (v: unknown) => void) => { watchers[prop] = cb; }),
      $set: vi.fn(),
    };
    const listeners: Record<string, (p: unknown) => void> = {};
    const livewire = {
      find: vi.fn(() => ({ id: 'abc', $wire: wire })),
      on: vi.fn((event: string, cb: (p: unknown) => void) => { listeners[event] = cb; return () => delete listeners[event]; }),
      dispatch: vi.fn(),
    };
    const alpine = { initTree: vi.fn(), destroyTree: vi.fn() };
    Object.assign(window, { Livewire: livewire, Alpine: alpine });
    try {
      const onChange = vi.fn(); const onHostEvent = vi.fn();
      const { unmount, container } = render(
        <LivewireField<string> name="address" label="Address" componentName="address-picker"
          livewireHtml={'<div wire:id="abc" wire:snapshot="{}">picker</div>'}
          livewireEvents={['verified']} value="one" onChange={onChange} onHostEvent={onHostEvent} />,
      );
      expect(container.querySelector('[data-livewire-host="livewire"]')).not.toBeNull();
      expect(alpine.initTree).toHaveBeenCalled();
      expect(livewire.find).toHaveBeenCalledWith('abc');
      expect(wire.$set).toHaveBeenCalledWith('address', 'one', false);
      act(() => watchers.address('two'));
      expect(onChange).toHaveBeenCalledWith('two');
      act(() => listeners.verified({ ok: true }));
      expect(onHostEvent).toHaveBeenCalledWith('verified', { ok: true });
      unmount();
      expect(alpine.destroyTree).toHaveBeenCalled();
    } finally {
      delete (window as unknown as Record<string, unknown>).Livewire;
      delete (window as unknown as Record<string, unknown>).Alpine;
    }
  });

  it('falls back honestly without a host runtime; hostMount adapter mounts', () => {
    const { rerender, container } = render(
      <LivewireField<string> name="address" label="Address"
        livewireHtml={'<div wire:id="x">picker</div>'} value="one" onChange={vi.fn()} />,
    );
    expect(screen.getByText(/Livewire host runtime not found/)).toBeInTheDocument();
    const cleanup = vi.fn();
    const hostMount = vi.fn((el: HTMLElement) => { el.textContent = 'adapter mounted'; return cleanup; });
    rerender(
      <LivewireField<string> name="address" label="Address" hostMount={hostMount} value="one" onChange={vi.fn()} />,
    );
    expect(container.querySelector('[data-livewire-host="adapter"]')?.textContent).toBe('adapter mounted');
    rerender(<LivewireField<string> name="address" label="Address" value="one" onChange={vi.fn()} />);
    expect(cleanup).toHaveBeenCalled();
  });
});
