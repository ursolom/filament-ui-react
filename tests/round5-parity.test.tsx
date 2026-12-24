/** Round-5 parity: login height/logo/labels, H1 width, sidebar tones. */
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoginPage } from '../src/components/panels/AuthPages';

const read = (path: string) => readFileSync(path, 'utf8');

describe('round-5 parity', () => {
  it('login card vertical rhythm targets ~449px', () => {
    const css = read('src/components/panels/panels.css');
    expect(css).toContain('padding-block: 3rem'); // recapture: official card p-12, 448px
    expect(css).toContain('.fi-auth-form { gap: 1.25rem; }'); // recapture rhythm
    expect(css).toContain('font-size: 0.8125rem; line-height: 1.25rem;');
  });

  it('auth logo 117x29 pale gold in dark', () => {
    const css = read('src/components/panels/panels.css');
    expect(css).toContain('inline-size: 7.5rem');
    expect(css).toContain('block-size: 1.875rem');
    expect(css).toContain('linear-gradient(90deg, #fb923c, #f97316)'); // round-6 orange
    const layout = read('src/layout/layout.css');
    expect(layout).toContain('stop-color: #fb923c');
    expect(layout).toContain('stop-color: #f97316');
    expect(read('src/layout/AppShell.tsx')).toContain('textLength="117"');
  });

  it('login labels show red asterisk, email autofocused, eye in hidden state', () => {
    render(
      <LoginPage
        logo={<span className="fi-demo-auth-logo">filament</span>}
        initialValues={{ email: 'a@b.c', password: 'x', remember: true }}
      />,
    );
    expect(screen.getByText('Email address').textContent).toContain('*');
    expect(screen.getByText('Password').textContent).toContain('*');
    expect(document.activeElement).toBe(screen.getByLabelText(/Email address/));
    expect(read('src/components/forms/TextInput.tsx')).toContain(
      "icon={revealed ? 's-eye-slash' : 's-eye'}",
    );
  });

  it('page H1 30px (width ~430) and sidebar tones', () => {
    const panels = read('src/components/panels/panels.css');
    expect(panels).toMatch(/\.fi-page-heading \{[\s\S]*?font-size: 1\.875rem;/);
    const nav = read('src/components/navigation/navigation.css');
    expect(nav).toMatch(/\.dark \.fi-sidebar-item \{\s*color: var\(--gray-200\);/);
    expect(nav).toMatch(
      /\.dark \.fi-sidebar-group-btn,\s*\.dark \.fi-sidebar-group-header \{ color: var\(--gray-400\); \}/,
    );
    // Anchor to the base label rule: the active-item rule
    // (.fi-active .fi-sidebar-item-label, source sidebar.css
    // text-primary-700 dark:text-primary-400) appears earlier.
    expect(nav).toMatch(
      /\.fi-sidebar-item\.fi-active \.fi-sidebar-item-label \{\s*color: var\(--primary-700\);/,
    );
    expect(nav).toMatch(
      /\.dark \.fi-sidebar-item\.fi-active \.fi-sidebar-item-label \{\s*color: var\(--primary-400\);/,
    );
    const label =
      nav.match(/^\.fi-sidebar-item-label \{([^}]*)}/m)?.[1] ?? '';
    // Source label is text-sm font-medium; ours carries that scale on
    // .fi-sidebar-item and the label inherits it.
    expect(label).toContain('font-size: inherit');
    expect(label).toContain('font-weight: inherit');
  });
});
