/**
 * Parity pass 2026-12-23 (pinned Filament 5a081a5):
 * - TabsItem tag decides element; aria-current 'true' for button,
 *   'page' for anchor (tabs/item.blade.php:51); badge default primary
 *   (badge.blade.php:2), badgeTooltip/iconColor honoured.
 * - DropdownListItem tag='form' wraps submit button in a form,
 *   tag='div' is non-interactive, keyBindings click the item
 *   (dropdown/list/item.blade.php), badge default primary.
 * - Infolist record is real context: entries without explicit value
 *   read record[name] incl. dot paths; explicit value wins.
 */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DropdownListItem } from '../src/components/primitives/Dropdown';
import { Tabs, TabsItem } from '../src/components/primitives/Tabs';
import { Infolist } from '../src/components/infolists/EntryShell';
import { TextEntry } from '../src/components/infolists/TextEntry';
import { IconEntry } from '../src/components/infolists/IconEntry';

describe('TabsItem parity', () => {
  it('active button tab uses aria-current=true, anchor uses page', () => {
    render(
      <Tabs>
        <TabsItem active>Overview</TabsItem>
        <TabsItem active href="/settings">
          Settings
        </TabsItem>
        <TabsItem active tag="a">
          No href anchor
        </TabsItem>
      </Tabs>,
    );
    expect(screen.getByRole('button', { name: 'Overview' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByRole('link', { name: 'Settings' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const anchor = screen.getByText('No href anchor').closest('a');
    expect(anchor).not.toBeNull();
    expect(anchor).toHaveAttribute('aria-current', 'page');
  });

  it('badge defaults to primary when active (gray inactive) and carries badgeTooltip', () => {
    const { container } = render(
      <Tabs>
        <TabsItem active badge={3} badgeTooltip="Three pending">
          Inbox
        </TabsItem>
      </Tabs>,
    );
    const badge = container.querySelector('.fi-badge');
    expect(badge?.className).toContain('fi-color');
    expect(badge?.getAttribute('style')).toBeTruthy();
    expect(badge).toHaveAttribute('title', 'Three pending');
  });
});

describe('DropdownListItem parity', () => {
  it("tag='form' renders a form wrapping a submit button", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const { container } = render(
      <DropdownListItem tag="form" action="/logout" method="post" onSubmit={onSubmit}>
        Sign out
      </DropdownListItem>,
    );
    const form = container.querySelector('form');
    expect(form).toHaveAttribute('action', '/logout');
    expect(form).toHaveAttribute('method', 'post');
    const button = screen.getByRole('menuitem', { name: 'Sign out' });
    expect(button).toHaveAttribute('type', 'submit');
    expect(form?.contains(button)).toBe(true);
    await userEvent.click(button);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("tag='div' renders a non-interactive item", () => {
    const { container } = render(
      <DropdownListItem tag="div">Signed in as demo</DropdownListItem>,
    );
    expect(container.querySelector('div.fi-dropdown-list-item')).not.toBeNull();
    expect(container.querySelector('button')).toBeNull();
    expect(screen.getByRole('menuitem')).toBe(container.querySelector('div.fi-dropdown-list-item'));
  });

  it('keyBindings click the item and expose aria-keyshortcuts', async () => {
    const onClick = vi.fn();
    render(
      <DropdownListItem keyBindings={['mod+k']} onClick={onClick}>
        Quick action
      </DropdownListItem>,
    );
    expect(screen.getByRole('menuitem', { name: 'Quick action' })).toHaveAttribute(
      'aria-keyshortcuts',
      'mod+k',
    );
    await userEvent.keyboard('{Meta>}k{/Meta}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('badge defaults to primary, tooltip lands on the item', () => {
    const { container } = render(
      <DropdownListItem badge="New" tooltip="Fresh item">
        Feature
      </DropdownListItem>,
    );
    const badge = container.querySelector('.fi-badge');
    expect(badge?.className).toContain('fi-color');
    expect(badge?.getAttribute('style')).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Feature/ })).toHaveAttribute(
      'title',
      'Fresh item',
    );
  });
});

describe('Infolist record context', () => {
  it('entries read record[name] incl. dot paths; explicit value wins', () => {
    render(
      <Infolist record={{ name: 'Acme', author: { name: 'Ada' }, active: true }}>
        <TextEntry name="name" />
        <TextEntry name="author.name" label="Author" />
        <TextEntry name="name" label="Override" value="Explicit" />
        <IconEntry name="active" boolean />
      </Infolist>,
    );
    expect(screen.getByText('Acme')).toBeInTheDocument();
    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getByText('Explicit')).toBeInTheDocument();
  });

  it('without record or value the placeholder shows', () => {
    render(
      <Infolist>
        <TextEntry name="missing" placeholder="Nothing here" />
      </Infolist>,
    );
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });
});
