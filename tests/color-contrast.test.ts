/**
 * Upstream color-map contrast resolution (pinned 5a081a5:
 * ButtonComponentColorMap / ComponentColorMap / Color::findShade).
 * Amber primary: 600 produces dark text so upstream pass 1 skips
 * it and falls back to bg-400/hover-300 dark text (white on
 * amber-600 is 3.19:1); blue demo primary keeps bg-600 white. Badge/link text shades
 * are the lightest shade meeting WCAG AA 4.5:1 on their surface.
 */
import { describe, expect, it } from 'vitest';
import { getSemanticColorStyle, type FilamentColor } from '../src/components/primitives/colors';

const COLORS: FilamentColor[] = ['primary', 'danger', 'info', 'success', 'warning'];

describe('semantic color contrast resolution', () => {
  it('amber primary button: fallback bg-400 dark text, blue demo bg-600 white', () => {
    const prod = getSemanticColorStyle('primary', 'button', 'production');
    expect(prod?.['--bg']).toBe('var(--primary-400)');
    expect(prod?.['--hover-bg']).toBe('var(--primary-300)');
    expect(prod?.['--text']).toMatch(/var\(--primary-(800|900|950)\)/);
    const demo = getSemanticColorStyle('primary', 'button', 'demo');
    expect(demo?.['--bg']).toBe('var(--primary-600)');
    expect(demo?.['--text']).toBe('oklch(1 0 0)');
  });

  it('badge/text shades are darker than 600 for light palettes', () => {
    for (const color of COLORS) {
      for (const variant of ['badge', 'text', 'outlined-button'] as const) {
        const style = getSemanticColorStyle(color, variant, 'production');
        const shade = Number(/-(\d+)\)/.exec(style?.['--text'] ?? '')?.[1]);
        expect(shade, `${color}/${variant}`).toBeGreaterThanOrEqual(600);
      }
    }
    // Green-600 on green-50 is ~3.1:1 (old axe violation); resolved is 700+.
    const badge = getSemanticColorStyle('success', 'badge', 'production');
    expect(badge?.['--text']).toMatch(/var\(--success-(700|800|900|950)\)/);
  });
});
