/** Round-6 parity: card height, orange logo, focus ring, solid eye, sidebar tones. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(path, 'utf8');

describe('round-6 parity', () => {
  it('login card height 442 -> ~449 via vertical padding only', () => {
    const css = read('src/components/panels/panels.css');
    expect(css).toContain('.fi-simple-card { gap: 1rem; padding-block: 2.71875rem; }');
    expect(css).toContain('padding-inline: 3rem'); // side padding PASS, untouched
  });

  it('logo muted orange both surfaces, glyph sizes/position', () => {
    const panels = read('src/components/panels/panels.css');
    expect(panels).toContain('linear-gradient(90deg, #fb923c, #f97316)');
    expect(panels).not.toContain('#fde68a');
    expect(panels).toContain('font-size: 2.1875rem');
    const layout = read('src/layout/layout.css');
    expect(layout).toContain('stop-color: #fb923c');
    expect(layout).toContain('stop-color: #f97316');
    expect(layout).not.toContain('#fde68a');
    expect(layout).toContain('margin-inline-start: 0.4375rem');
    expect(read('src/layout/AppShell.tsx')).toContain('textLength="105"');
  });

  it('auth autofocus shows 2px primary ring (cascade fix)', () => {
    const css = read('src/components/panels/panels.css');
    expect(css).toContain(
      '.fi-auth-form .fi-input-wrp:focus-within:not(.fi-disabled) { box-shadow: 0 0 0 2px var(--primary-600); }',
    );
    expect(css).toContain(
      '.dark .fi-auth-form .fi-input-wrp:focus-within:not(.fi-disabled) { box-shadow: 0 0 0 2px var(--primary-500); }',
    );
    // focus rule must come after the base auth box-shadow it overrides
    expect(css.indexOf(':focus-within:not(.fi-disabled) { box-shadow: 0 0 0 2px var(--primary-600)'))
      .toBeGreaterThan(css.indexOf('.fi-auth-form .fi-input-wrp { box-shadow: 0 1px 2px'));
  });

  it('password eye is solid; sidebar dark tones not inverted', () => {
    expect(read('src/components/forms/TextInput.tsx')).toContain(
      "icon={revealed ? 's-eye-slash' : 's-eye'}",
    );
    const nav = read('src/components/navigation/navigation.css');
    expect(nav).toMatch(/\.fi-sidebar-item \{[\s\S]*?color: var\(--gray-700\);/);
    expect(nav).toMatch(/\.dark \.fi-sidebar-item \{\s*color: var\(--gray-200\);\s*font-weight: 600;/);
    expect(nav).toContain('.dark .fi-sidebar-group-header { color: var(--gray-400); }');
  });
});
