/**
 * Visual / computed-style / a11y-subset tests.
 *   bun run test -- tests/visual
 * jsdom has no layout engine, so these assert compiled CSS tokens
 * and computed styles, not geometry or screenshots.
 */
import { cleanup, render } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { CATEGORIES, FIXTURES } from './fixtures';
import {
  EXPECTED,
  VIEWPORTS,
  auditA11y,
  collectClassCandidates,
  compileLibraryCss,
  contrastRatio,
  injectCss,
  sampleComputedStyle,
  setViewport,
  verifyAgainstPinnedSource,
} from './harness';


beforeAll(async () => {
  // First pass: render everything once to harvest Tailwind candidates.
  const candidates = new Set<string>();
  for (const fixture of FIXTURES) {
    const { container } = render(<div>{fixture.element}</div>);
    collectClassCandidates(container).forEach((c) => candidates.add(c));
    cleanup();
  }
  injectCss(await compileLibraryCss([...candidates]));
}, 120_000);


describe('fixture coverage', () => {
  it('covers all 10 component categories', () => {
    expect([...new Set(FIXTURES.map((f) => f.category))].sort()).toEqual([...CATEGORIES].sort());
  });
});

describe('pinned Filament source tokens', () => {
  it('EXPECTED values still match the pinned checkout (or BLOCKED)', () => {
    const check = verifyAgainstPinnedSource();
    if (check === null) {
      console.warn('BLOCKED: pinned Filament checkout not present; token expectations unverified against source');
      return;
    }
    expect(check.ok, check.detail).toBe(true);
  });

  it('compiled :root exposes sidebar/topbar/color tokens verbatim', () => {
    const root = getComputedStyle(document.documentElement);
    expect(root.getPropertyValue('--sidebar-width').trim()).toBe(EXPECTED.sidebarWidthVar);
    expect(root.getPropertyValue('--sidebar-collapsed-width').trim()).toBe(
      EXPECTED.sidebarCollapsedWidthVar,
    );
    expect(root.getPropertyValue('--topbar-height').trim()).toBe(EXPECTED.topbarHeightVar);
    expect(root.getPropertyValue('--gray-950').trim()).toBe(EXPECTED.gray950);
    expect(root.getPropertyValue('--gray-500').trim()).toBe(EXPECTED.gray500);
    // Production default primary is Amber (Color.php); a demo/blue
    // override would change this and must be a deliberate decision.
    expect(root.getPropertyValue('--primary-500').trim()).toBe(EXPECTED.primary500Amber);
  });

  it('token-pair contrast meets WCAG AA for text (4.5:1)', () => {
    const white = 1;
    // gray-950 body text and gray-500 secondary text on white.
    expect(contrastRatio(EXPECTED.gray950, white)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(EXPECTED.gray500, white)).toBeGreaterThanOrEqual(4.5);
  });
});

for (const viewport of VIEWPORTS) {
  describe(`fixtures @ ${viewport.name} ${viewport.width}x${viewport.height}`, () => {
    for (const fixture of FIXTURES) {
      it(`${fixture.id}: renders, probe styled, a11y subset clean`, () => {
        setViewport(viewport.width, viewport.height);
        const { container } = render(<div data-fixture={fixture.id}>{fixture.element}</div>);
        const probe = container.querySelector(fixture.probe);
        const violations = auditA11y(container);
        expect(probe, `probe ${fixture.probe} not found`).not.toBeNull();
        expect(violations).toEqual([]);
      });
    }
  });
}

describe('computed-style parity vs pinned source', () => {
  it('button geometry/typography matches button.css', () => {
    setViewport(1440, 900);
    const { container } = render(FIXTURES[0].element);
    const button = container.querySelector('.fi-btn')!;
    const cs = sampleComputedStyle(button);
    for (const [prop, value] of Object.entries(EXPECTED.button)) {
      expect(cs[prop], `button ${prop}`).toBe(value);
    }
    const disabled = [...container.querySelectorAll('.fi-btn')].find(
      (b) => (b as HTMLButtonElement).disabled,
    )!;
    expect(getComputedStyle(disabled).opacity).toBe(EXPECTED.buttonDisabled.opacity);
  });

  it('badge geometry/typography matches badge.css', () => {
    const { container } = render(FIXTURES[0].element);
    const badge = container.querySelector('.fi-badge')!;
    const cs = sampleComputedStyle(badge);
    for (const [prop, value] of Object.entries(EXPECTED.badge)) {
      expect(cs[prop], `badge ${prop}`).toBe(value);
    }
  });

  it('layout geometry is BLOCKED in jsdom (rect width 0, not a pass)', () => {
    const { container } = render(FIXTURES[0].element);
    const width = container.querySelector('.fi-btn')!.getBoundingClientRect().width;
    // If this ever becomes non-zero a real layout engine is present and
    // the screenshot/geometry harness should be enabled instead.
    expect(width).toBe(0);
  });
});
