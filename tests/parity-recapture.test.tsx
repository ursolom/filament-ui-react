/**
 * Parity batch (2026-12-24 recapture + urgent fixes): nested-li
 * hydration, modal global search, import/export labels, primary
 * button theme marker.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { importAction, exportAction } from '../src/components/actions/presets';
import { GlobalSearch } from '../src/components/navigation/GlobalSearch';
import { Button } from '../src/components/primitives/Button';
import { UnorderedList } from '../src/components/schemas/UnorderedList';
import { Schema } from '../src/components/schemas/schema';

describe('UnorderedList nested li', () => {
  it('bare <li> children are not wrapped in another <li>', () => {
    const { container } = render(
      <Schema>
        <UnorderedList>
          <li>one</li>
          <li>two</li>
        </UnorderedList>
      </Schema>,
    );
    expect(container.querySelectorAll('li li')).toHaveLength(0);
    expect(container.querySelectorAll('ul > li')).toHaveLength(2);
  });

  it('non-li children still get an <li> each', () => {
    const { container } = render(
      <Schema>
        <UnorderedList>
          <span>one</span>
          <span>two</span>
        </UnorderedList>
      </Schema>,
    );
    expect(container.querySelectorAll('ul > li')).toHaveLength(2);
  });
});

describe('GlobalSearch icon trigger modal', () => {
  it('opens a modal, shows results, Esc closes back to the icon', async () => {
    const onSelect = vi.fn();
    render(
      <GlobalSearch
        trigger="icon"
        debounceMs={0}
        onSelect={onSelect}
        groups={[
          {
            label: 'Products',
            results: [
              { id: '1', title: 'Alpha widget', href: '/admin/shop/products/1/edit' },
            ],
          },
        ]}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Global search' }));
    const dialog = screen.getByRole('dialog', { name: 'Global search' });
    expect(dialog).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText('Search'), 'alpha');
    expect(await screen.findByText('Alpha widget')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Global search' })).toBeInTheDocument();
  });

  it('backdrop click closes the modal', async () => {
    const { container } = render(
      <GlobalSearch trigger="icon" groups={[]} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Global search' }));
    const backdrop = container.querySelector('.fi-global-search-modal-backdrop');
    expect(backdrop).not.toBeNull();
    await userEvent.click(backdrop as Element);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('import/export preset labels', () => {
  it('include the lowercase model plural like the official buttons', () => {
    expect(
      importAction({ modelLabelPlural: 'Product Categories' }).label,
    ).toBe('Import product categories');
    expect(exportAction({ modelLabelPlural: 'Products' }).label).toBe(
      'Export products',
    );
    expect(importAction().label).toBe('Import');
  });
});

describe('Button theme marker', () => {
  it('primary buttons carry data-color for theme-subtree shades', () => {
    render(<Button>Sign in</Button>);
    expect(screen.getByRole('button', { name: 'Sign in' })).toHaveAttribute(
      'data-color',
      'primary',
    );
  });
});
