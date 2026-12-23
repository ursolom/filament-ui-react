/**
 * Phase 7 QA — Button, Action modal lifecycle, GlobalSearch keyboard.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../src/components/primitives/Button';
import { Action } from '../src/components/actions/Action';
import { GlobalSearch } from '../src/components/navigation/GlobalSearch';
import { NotificationProvider } from '../src/components/notifications';

describe('Button', () => {
  it('fires onClick and exposes fi-btn classes', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveClass('fi-btn');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disabled button does not fire', async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders as link when href given', () => {
    render(<Button href="/admin">Dashboard</Button>);
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '/admin',
    );
  });
});

describe('Action modal lifecycle', () => {
  it('confirmation modal runs handler only after confirm', async () => {
    const onRun = vi.fn();
    render(
      <NotificationProvider>
        <Action
          def={{
            name: 'delete',
            label: 'Delete',
            color: 'danger',
            requiresConfirmation: true,
            modal: { heading: 'Delete record?' },
            onRun,
          }}
        />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('Delete record?')).toBeInTheDocument();
    expect(onRun).not.toHaveBeenCalled();
    const confirm = screen
      .getAllByRole('button')
      .find((b) => /confirm|delete/i.test(b.textContent ?? '') && b.textContent !== 'Delete');
    expect(confirm).toBeTruthy();
    await userEvent.click(confirm!);
    await waitFor(() => expect(onRun).toHaveBeenCalledTimes(1));
  });

  it('validation errors keep modal open and block handler', async () => {
    const onRun = vi.fn();
    render(
      <NotificationProvider>
        <Action
          def={{
            name: 'rename',
            label: 'Rename',
            modal: { heading: 'Rename record', submitLabel: 'Save' },
            form: (ctx) => (<div><p>Form body</p>{ctx.errors.name ? <p>{String(ctx.errors.name)}</p> : null}</div>),
            validate: () => ({ name: 'Name is required' }),
            onRun,
          }}
        />
      </NotificationProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Rename' }));
    expect(await screen.findByText('Form body')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText(/Name is required/)).toBeInTheDocument();
    expect(onRun).not.toHaveBeenCalled();
    expect(screen.getByText('Form body')).toBeInTheDocument();
  });

  it('hidden and unauthorized actions do not render', () => {
    render(
      <NotificationProvider>
        <Action def={{ name: 'a', label: 'Hidden one', hidden: true }} />
        <Action def={{ name: 'b', label: 'Unauthorized one', authorized: false }} />
      </NotificationProvider>,
    );
    expect(screen.queryByText('Hidden one')).not.toBeInTheDocument();
    expect(screen.queryByText('Unauthorized one')).not.toBeInTheDocument();
  });
});

// Source (global-search.blade.php / global-search.js at 5a081a5): an
// inline field with an anchored results dropdown — no modal palette.
// Key bindings are opt-in (HasGlobalSearch::$globalSearchKeyBindings
// defaults to []) and only focus the field; ArrowDown from the field
// focuses the first result link, Enter activates that link, and
// Escape (with a query) dismisses the dropdown, keeping the field.
describe('GlobalSearch keyboard', () => {
  const groups = [
    {
      label: 'Products',
      results: [
        { id: '1', title: 'Alpha Widget', href: '/admin/shop/products/1' },
        { id: '2', title: 'Beta Widget', href: '/admin/shop/products/2' },
      ],
    },
  ];

  it('opt-in Ctrl+K focuses the field, filters, ArrowDown + Enter select', async () => {
    const onSelect = vi.fn();
    render(
      <GlobalSearch
        groups={groups}
        onSelect={onSelect}
        keyBindings={['ctrl+k']}
      />,
    );
    // Inline field is always rendered; no results before a query.
    const input = screen.getByPlaceholderText(/search/i);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Beta Widget')).not.toBeInTheDocument();

    await userEvent.keyboard('{Control>}k{/Control}');
    await waitFor(() => expect(input).toHaveFocus());
    await userEvent.type(input, 'beta');
    expect(await screen.findByText('Beta Widget')).toBeInTheDocument();
    expect(screen.queryByText('Alpha Widget')).not.toBeInTheDocument();

    // ArrowDown moves focus to the first (only) result link; Enter
    // then activates it natively, which reports the selection.
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(screen.getByRole('link', { name: /Beta Widget/ })).toHaveFocus(),
    );
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(onSelect).toHaveBeenCalledTimes(1));
    expect(onSelect.mock.calls[0][0].title).toBe('Beta Widget');
  });

  it('Escape dismisses the dropdown but keeps the field and query', async () => {
    render(<GlobalSearch groups={groups} />);
    const input = screen.getByPlaceholderText(/search/i);
    await userEvent.type(input, 'beta');
    expect(await screen.findByText('Beta Widget')).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(
        document.querySelector('.fi-global-search-results-ctn'),
      ).toHaveAttribute('hidden'),
    );
    // The field is not a palette: it stays mounted, focused, with
    // the query intact (source dismiss() only closes the results).
    expect(screen.getByPlaceholderText(/search/i)).toBe(input);
    expect(input).toHaveFocus();
    expect(input).toHaveValue('beta');
  });
});
