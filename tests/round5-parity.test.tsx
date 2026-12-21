/** Round-5 parity: login height/logo/labels, H1 width, sidebar tones. */
import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LoginPage } from '../src/components/panels/AuthPages';

const read = (path: string) => readFileSync(path, 'utf8');

describe('round-5 parity', () => {
  it('login card vertical rhythm targets ~449px', () => {
    const css = read('src/components/panels/panels.css');
    expect(css).toContain('.fi-simple-card { gap: 1rem; padding-block: 2.5rem; }');
    expect(css).toContain('.fi-auth-form { gap: 1.5rem; }');
    expect(css).toContain('font-size: 0.8125rem; line-height: 1.25rem;');
  });

  it('auth logo 117x29 pale gold in dark', () => {
    const css = read('src/components/panels/panels.css');
    expect(css).toContain('inline-size: 7.3125rem');
    expect(css).toContain('block-size: 1.8125rem');
    expect(css).toContain('linear-gradient(90deg, #fde68a, #fcd34d)');
    expect(css).not.toContain('#f97316');
    const layout = read('src/layout/layout.css');
    expect(layout).toContain('stop-color: #fde68a');
    expect(layout).toContain('stop-color: #fcd34d');
    expect(read('src/layout/AppShell.tsx')).toContain('textLength="111"');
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
      "icon={revealed ? 'o-eye-slash' : 'o-eye'}",
    );
  });

  it('page H1 30px (width ~430) and sidebar tones', () => {
    const panels = read('src/components/panels/panels.css');
    expect(panels).toMatch(/\.fi-page-heading \{[\s\S]*?font-size: 1\.875rem;/);
    const nav = read('src/components/navigation/navigation.css');
    expect(nav).toMatch(/\.dark \.fi-sidebar-item \{\s*color: var\(--gray-400\);/);
    expect(nav).toMatch(
      /\.dark \.fi-sidebar-group-btn,\s*\.dark \.fi-sidebar-group-header \{ color: var\(--gray-300\); \}/,
    );
    const label = nav.match(/\.fi-sidebar-item-label \{([^}]*)}/)?.[1] ?? '';
    expect(label).toContain('font-size: inherit');
    expect(label).toContain('font-weight: inherit');
  });
});
