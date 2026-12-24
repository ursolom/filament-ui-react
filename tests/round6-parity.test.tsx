/** Round-6 parity: card height, orange logo, focus ring, solid eye, sidebar tones. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');

describe('round-6 parity', () => {
  it('login card height 442 -> ~449 via vertical padding only', () => {
    const css = read('src/components/panels/panels.css');
    expect(css).toContain('.fi-simple-card { gap: 1.5rem; padding-block: 3rem; }'); // recapture 2026-12-24
    expect(css).toContain('padding-inline: 3rem'); // side padding PASS, untouched
  });

  it('logo muted orange both surfaces, glyph sizes/position', () => {
    const panels = read('src/components/panels/panels.css');
    expect(panels).toContain('linear-gradient(90deg, #fb923c, #f97316)');
    expect(panels).not.toContain('#fde68a');
    expect(panels).toContain('font-size: 1.875rem');
    const layout = read('src/layout/layout.css');
    expect(layout).toContain('stop-color: #fb923c');
    expect(layout).toContain('stop-color: #f97316');
    expect(layout).not.toContain('#fde68a');
    expect(layout).toContain('margin-inline-start: 0.4375rem');
    expect(read('src/layout/AppShell.tsx')).toContain('textLength="117"');
  });

  it('auth autofocus shows 2px primary ring (cascade fix)', () => {
    // Source wrapper.css: every .fi-input-wrp gets
    // focus-within:ring-2 ring-primary-600 dark:ring-primary-500;
    // that general rule lives in primitives.css.
    expect(read('src/components/primitives/primitives.css')).toContain(
      'ring-2 ring-primary-600 dark:ring-primary-500',
    );
    // The demo-scoped auth base box-shadow is unlayered and would
    // override the layered primitives ring, so panels.css restores
    // the same 2px ring inside that demo scope only.
    const css = read('src/components/panels/panels.css');
    expect(css).toContain(
      "[data-theme='demo'] .fi-auth-form .fi-input-wrp:focus-within:not(.fi-disabled), .fi-simple-layout[data-theme='demo'] .fi-auth-form .fi-input-wrp:focus-within:not(.fi-disabled) { box-shadow: 0 0 0 2px var(--primary-600); }",
    );
    // .dark and data-theme both sit on <html>, so the dark scope
    // must match same-element as well as descendant placement.
    expect(css).toContain(
      ":is(.dark[data-theme='demo'], .dark [data-theme='demo']) .fi-auth-form .fi-input-wrp:focus-within:not(.fi-disabled) { box-shadow: 0 0 0 2px var(--primary-500); }",
    );
    expect(css).toContain(
      ":is(.dark[data-theme='demo'], .dark [data-theme='demo']) .fi-auth-form .fi-fo-field-label { color: var(--gray-200); }",
    );
    // focus rule must come after the base auth box-shadow it overrides
    expect(css.indexOf(':focus-within:not(.fi-disabled) { box-shadow: 0 0 0 2px var(--primary-600)'))
      .toBeGreaterThan(css.indexOf("[data-theme='demo'] .fi-auth-form .fi-input-wrp,"));
  });

  it('password eye is solid; sidebar dark tones not inverted', () => {
    expect(read('src/components/forms/TextInput.tsx')).toContain(
      "icon={revealed ? 's-eye-slash' : 's-eye'}",
    );
    const nav = read('src/components/navigation/navigation.css');
    // Source sidebar.css: item label text-sm font-medium
    // text-gray-700 dark:text-gray-200 (500 in both modes, not 600);
    // group label text-gray-500 dark:text-gray-400.
    expect(nav).toMatch(/\.fi-sidebar-item \{[\s\S]*?color: var\(--gray-700\);/);
    expect(nav).toMatch(
      /\.dark \.fi-sidebar-item \{\s*color: var\(--gray-200\);[^}]*?font-weight: 500;/,
    );
    expect(nav).toMatch(
      /\.dark \.fi-sidebar-group-btn,\s*\.dark \.fi-sidebar-group-header \{ color: var\(--gray-400\); \}/,
    );
  });
});
