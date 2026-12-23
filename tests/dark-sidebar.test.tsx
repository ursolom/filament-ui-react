/**
 * Dark mode / sidebar / docs regressions (2026-12-23):
 * - dark form labels invisible on the Profile page,
 * - sidebar user menu offset/clipped (collapsed rail),
 * - collapsed rail icons missing with dotted grouped-border rows,
 * - docs sidebar yellow (amber primary) active text,
 * - dropdown/menu enter animation at Filament's 75ms.
 */
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Sidebar } from '../src/components/navigation/Sidebar';
import { UserMenu } from '../src/components/navigation/UserMenu';

const read = (path: string) => readFileSync(path, 'utf8');

describe('dark form labels', () => {
  it('every @apply sheet using dark: registers the class variant itself', () => {
    // A sheet compiled on its own (per-component CSS imports) must
    // not fall back to Tailwind's prefers-color-scheme dark variant:
    // with the OS in light mode that left labels gray-950 on the
    // dark surface.
    for (const sheet of [
      'src/components/forms/forms.css',
      'src/components/primitives/primitives.css',
      'src/components/schemas/schemas.css',
      'src/components/infolists/infolists.css',
      'src/components/notifications/notifications.css',
    ]) {
      expect(read(sheet), sheet).toContain(
        '@custom-variant dark (&:where(.dark, .dark *));',
      );
    }
  });

  it('field/section/entry labels take the --role-label token', () => {
    // --role-label is gray-950 in light and white under .dark, so
    // the label flips with the class even without the variant.
    expect(read('src/components/forms/forms.css')).toMatch(
      /\.fi-fo-field-label \{[^}]*color: var\(--role-label\);/s,
    );
    expect(read('src/components/schemas/schemas.css')).toMatch(
      /\.fi-sc-section-label \{[^}]*color: var\(--role-label\);/s,
    );
    expect(read('src/components/infolists/infolists.css')).toMatch(
      /\.fi-in-entry-label \{[^}]*color: var\(--role-label\);/s,
    );
  });
});

describe('collapsed sidebar rail', () => {
  it('iconless grouped item shows its initial, never a grouped dot', () => {
    const { container } = render(
      <Sidebar
        collapsed
        groups={[
          {
            label: 'Shop',
            items: [
              { label: 'Orders', href: '/admin/orders' },
              { label: 'Products', icon: 'o-cube', href: '/admin/products' },
            ],
          },
        ]}
        currentUrl="/admin/orders"
      />,
    );
    const initial = container.querySelector('.fi-sidebar-item-initial');
    expect(initial?.textContent).toBe('O');
    expect(
      container.querySelector('.fi-sidebar-item-grouped-border'),
    ).toBeNull();
  });

  it('rail rows are one centred 40px column (no -mx-2 leak)', () => {
    const css = read('src/components/navigation/navigation.css');
    expect(css).toMatch(
      /\.fi-sidebar\.fi-collapsed \.fi-sidebar-group \{[^}]*max-width: 2\.5rem;[^}]*margin-inline: auto;/s,
    );
    expect(css).toMatch(
      /\.fi-sidebar\.fi-collapsed \.fi-sidebar-item-grouped-border \{\s*display: none;/s,
    );
  });

  it('collapsed user menu opens beside the rail, not shift-clamped', async () => {
    render(
      <UserMenu
        user={{ name: 'Soliman Ramadan' }}
        variant="sidebar"
        collapsed
        profileHref="#profile"
        onLogout={() => {}}
      />,
    );
    await userEvent.click(
      screen.getByRole('button', { name: /Soliman Ramadan menu/i }),
    );
    const portal = document.querySelector('[data-floating-portal]');
    expect(portal?.getAttribute('data-placement')).toBe('right-end');
  });
});

describe('docs sidebar active state', () => {
  it('active text/fill are neutral, not amber primary', () => {
    const css = read('src/docs/docs.css');
    const category = css.match(
      /\.docs-nav-category\[data-active\] \.docs-nav-category-label \{([^}]*)\}/s,
    )?.[1];
    expect(category).toContain('color: var(--role-text)');
    expect(category).not.toContain('--primary');
    const toc = css.match(
      /\.docs-toc a\[aria-current='true'\] \{([^}]*)\}/s,
    )?.[1];
    expect(toc).toContain('color: var(--role-text)');
    expect(toc).not.toContain('--primary');
  });
});

describe('dropdown/menu animation', () => {
  it('classic enter is Filament 75ms scale-95 fade', () => {
    const css = read('src/components/primitives/primitives.css');
    expect(css).toContain('@keyframes fi-dropdown-in');
    expect(css).toMatch(
      /animation: fi-dropdown-in var\(--motion-fast\) ease-out;/,
    );
    // --motion-fast is the 75ms token.
    expect(read('src/tokens/tokens.css')).toContain('--motion-fast: 75ms;');
  });

  it('smooth menus also enter in 75ms', () => {
    expect(read('src/layout/motion.css')).toMatch(
      /animation: fi-motion-dropdown 75ms var\(--fi-motion-spring\) backwards;/,
    );
  });

  it('portal measures the untransformed panel box', () => {
    const src = read('src/components/primitives/FloatingPortal.tsx');
    expect(src).toContain('panelEl.offsetWidth');
    expect(src).toContain('panelEl.offsetHeight');
  });
});
