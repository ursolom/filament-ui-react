/** Smooth deepening: caret math, nav direction, KPI count-up parsing. */
import { readFileSync } from 'node:fs';
import { act, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  applyTextTransform,
  inputCaretPosition,
  maskPasswordText,
  SmoothCaret,
  textareaCaretPosition,
  wrapLineStarts,
  type CaretBoxMetrics,
} from '../src/components/forms/SmoothCaret';
import { Input } from '../src/components/primitives/Input';
import {
  formatStatValue,
  parseStatValue,
} from '../src/components/widgets/StatsOverviewWidget';
import { navDirection } from '../src/layout/motion';

const metrics: CaretBoxMetrics = {
  width: 212,
  height: 36,
  paddingLeft: 12,
  paddingRight: 12,
  paddingTop: 6,
  borderLeft: 0,
  borderRight: 0,
  borderTop: 0,
  scrollLeft: 0,
  scrollTop: 0,
  lineHeight: 24,
  fontSize: 14,
  direction: 'ltr',
  textAlign: 'start',
};

// Monospace measure: 7px per char.
const measure = (text: string) => text.length * 7;

describe('caret math', () => {
  it('input caret x = padding + measured text width, scroll subtracted', () => {
    expect(inputCaretPosition(measure('hello'), measure('hello world'), metrics).x).toBe(12 + 35);
    expect(
      inputCaretPosition(35, 77, { ...metrics, scrollLeft: 20 }).x,
    ).toBe(12 + 35 - 20);
  });

  it('RTL start alignment anchors from the right', () => {
    const pos = inputCaretPosition(35, 77, { ...metrics, direction: 'rtl' });
    expect(pos.x).toBe(212 - 12 - 35);
  });

  it('center alignment offsets by half the slack', () => {
    const pos = inputCaretPosition(35, 70, { ...metrics, textAlign: 'center' });
    // content width 188, slack 118, half 59
    expect(pos.x).toBe(12 + 59 + 35);
  });

  it('password measurement uses mask dots', () => {
    expect(maskPasswordText('secret')).toBe('••••••');
    expect(maskPasswordText('')).toBe('');
  });

  it('wrapLineStarts wraps words and breaks long words', () => {
    // maxWidth 70 = 10 chars
    expect(wrapLineStarts('hello world foo', measure, 70)).toEqual([0, 6]);
    expect(wrapLineStarts('hello world foo bar', measure, 56)).toEqual([0, 6, 12]);
    expect(wrapLineStarts('abcdefghijklmnop', measure, 70)).toEqual([0, 10]);
    expect(wrapLineStarts('short', measure, 70)).toEqual([0]);
  });

  it('textarea caret follows newlines, wrap and scroll', () => {
    const m = { ...metrics, width: 94 }; // content 70 = 10 chars
    const text = 'hello world\nsecond line here';
    // index 8 = inside "world" on wrapped line 2
    const wrapped = textareaCaretPosition(text, 8, measure, m);
    expect(wrapped.y).toBeGreaterThan(metrics.paddingTop + 24);
    // start of second paragraph
    const second = textareaCaretPosition(text, 12, measure, m);
    expect(second.x).toBe(12);
    expect(second.y).toBeGreaterThan(wrapped.y);
    // scroll shifts up
    const scrolled = textareaCaretPosition(text, 12, measure, {
      ...m,
      scrollTop: 24,
    });
    expect(scrolled.y).toBe(second.y - 24);
  });
});

describe('nav direction', () => {
  it('list -> create/edit/view is forward, reverse is back', () => {
    expect(navDirection('/admin/shop/products', '/admin/shop/products/create')).toBe('forward');
    expect(navDirection('/admin/shop/products', '/admin/shop/products/5/edit')).toBe('forward');
    expect(navDirection('/admin/shop/products', '/admin/shop/products/5')).toBe('forward');
    expect(navDirection('/admin/shop/products/5/edit', '/admin/shop/products')).toBe('back');
    expect(navDirection('/admin/shop/products/create', '/admin/shop/products')).toBe('back');
  });

  it('sidebar siblings and dashboards crossfade', () => {
    expect(navDirection('/admin/shop/products', '/admin/shop/orders')).toBe('sibling');
    expect(navDirection('/admin', '/admin/shop/products')).toBe('sibling');
    expect(navDirection('/admin/login', '/admin')).toBe('sibling');
    expect(navDirection('/gallery/tokens', '/gallery/forms')).toBe('sibling');
  });

  it('popstate is back', () => {
    expect(
      navDirection('/admin/shop/products', '/admin', { pop: true }),
    ).toBe('back');
  });
});

describe('KPI count-up parsing', () => {
  it('parses prefix, grouping, decimals, suffix', () => {
    const parsed = parseStatValue('$1,234.50');
    expect(parsed).toMatchObject({ prefix: '$', amount: 1234.5, decimals: 2, grouped: true });
    expect(formatStatValue(parsed!, 500)).toBe('$500.00');
    expect(formatStatValue(parsed!, 1234.5)).toBe('$1,234.50');
    expect(parseStatValue('98%')).toMatchObject({ amount: 98, suffix: '%' });
    expect(parseStatValue(42)).toMatchObject({ amount: 42 });
    expect(parseStatValue('N/A')).toBeNull();
  });
});

describe('smooth CSS scoping', () => {
  it('every new rule stays under html[data-motion=smooth]', () => {
    const css = readFileSync('src/layout/motion.css', 'utf8');
    const unscoped = css
      .split('\n')
      .filter((line) => line.startsWith('.fi-') || line.startsWith('html {'));
    expect(unscoped).toEqual([]);
    for (const needle of [
      'fi-smooth-caret',
      'data-nav-direction',
      'fi-shared-record',
      'data-theme-transition',
      'fi-global-search-exiting',
      'fi-badge-label',
      'fi-ta-row-exit',
      'fi-no-notification-progress',
      'fi-dragging',
    ]) {
      expect(css).toContain(needle);
    }
  });
});

describe('caret regressions', () => {
  it('scrolled RTL input caret moves with the content, not off-field', () => {
    // Negative scrollLeft model: revealing leftward overflow
    // shifts content right, so the caret x grows.
    const pos = inputCaretPosition(35, 400, {
      ...metrics,
      direction: 'rtl',
      scrollLeft: -20,
    });
    expect(pos.x).toBe(212 - 12 - 35 + 20);
    // Right-aligned LTR scrolled: content moves left.
    const ltr = inputCaretPosition(35, 400, {
      ...metrics,
      textAlign: 'right',
      scrollLeft: 20,
    });
    expect(ltr.x).toBe(212 - 12 - 35 - 20);
  });

  it('password mask counts code points; text-transform is measured', () => {
    expect(maskPasswordText('a😀b')).toBe('•••');
    expect(applyTextTransform('abc def', 'uppercase')).toBe('ABC DEF');
    expect(applyTextTransform('abc def', 'capitalize')).toBe('Abc Def');
    expect(applyTextTransform('AbC', 'lowercase')).toBe('abc');
    expect(applyTextTransform('AbC', 'none')).toBe('AbC');
  });

  it('opaque record ids navigate forward; hashes are ignored', () => {
    expect(
      navDirection('/admin/shop/products', '/admin/shop/products/01ARZ3NDEKTSV4RRFFQ69G5FAV'),
    ).toBe('forward');
    expect(
      navDirection('/admin/shop/products#top', '/admin/shop/products/create#form'),
    ).toBe('forward');
  });
});

describe('SmoothCaret component lifecycle', () => {
  afterEach(() => {
    document.documentElement.dataset.motion = 'classic';
    vi.restoreAllMocks();
  });

  function mockCanvas() {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      measureText: (text: string) => ({ width: text.length * 7 }),
      font: '',
      fontKerning: 'auto',
    } as unknown as CanvasRenderingContext2D);
  }
  const settle = () =>
    act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 60));
    });

  it('caret returns on refocus at the same position; selection hides it', async () => {
    mockCanvas();
    document.documentElement.dataset.motion = 'smooth';
    render(
      <SmoothCaret>
        <input aria-label="Name" defaultValue="hello" />
      </SmoothCaret>,
    );
    const input = screen.getByLabelText('Name') as HTMLInputElement;
    act(() => {
      input.focus();
      input.setSelectionRange(5, 5);
    });
    await settle();
    expect(screen.getByTestId('smooth-caret')).toBeTruthy();
    expect(input.classList.contains('fi-smooth-caret-on')).toBe(true);

    act(() => input.blur());
    await settle();
    expect(screen.queryByTestId('smooth-caret')).toBeNull();
    expect(input.classList.contains('fi-smooth-caret-on')).toBe(false);

    // Regression: same caret position as before the blur used to
    // match a stale key and leave the field with no caret at all.
    act(() => {
      input.focus();
      input.setSelectionRange(5, 5);
    });
    await settle();
    expect(screen.getByTestId('smooth-caret')).toBeTruthy();

    // A range selection shows the native selection, no overlay.
    act(() => input.setSelectionRange(1, 4));
    await settle();
    expect(screen.queryByTestId('smooth-caret')).toBeNull();
    expect(input.classList.contains('fi-smooth-caret-on')).toBe(false);
  });

  it('classic mode never overlays or hides the native caret', async () => {
    mockCanvas();
    document.documentElement.dataset.motion = 'classic';
    render(
      <SmoothCaret>
        <input aria-label="Name" defaultValue="hello" />
      </SmoothCaret>,
    );
    const input = screen.getByLabelText('Name') as HTMLInputElement;
    act(() => {
      input.focus();
      input.setSelectionRange(5, 5);
    });
    await settle();
    expect(screen.queryByTestId('smooth-caret')).toBeNull();
    expect(input.classList.contains('fi-smooth-caret-on')).toBe(false);
  });

  it('forwards object and callback refs, including through Input', () => {
    const objectRef = createRef<HTMLInputElement>();
    const { rerender } = render(
      <SmoothCaret>
        <Input ref={objectRef} aria-label="Wrapped" />
      </SmoothCaret>,
    );
    expect(objectRef.current).toBeInstanceOf(HTMLInputElement);
    const callbackRef = vi.fn();
    rerender(
      <SmoothCaret>
        <input ref={callbackRef} aria-label="Wrapped" />
      </SmoothCaret>,
    );
    expect(callbackRef).toHaveBeenCalledWith(
      expect.any(HTMLInputElement),
    );
    expect(objectRef.current).toBeNull();
  });
});

describe('smooth CSS regressions', () => {
  const css = readFileSync('src/layout/motion.css', 'utf8');
  it('does not break table/search scrolling or modal leave', () => {
    expect(css).not.toMatch(/\.fi-ta-content-ctn \{\s*overflow: hidden/);
    expect(css).toContain('overflow-x: hidden');
    expect(css).toContain('.fi-modal-slide-over .fi-modal-window');
    expect(css).not.toContain('.fi-slide-over');
    expect(css).toMatch(/fi-motion-pop[^;]*backwards/);
  });
  it('chart draw-in targets the line only; skeleton covers table bars', () => {
    expect(css).toContain('.fi-wi-chart svg .fi-wi-chart-line');
    expect(css).not.toContain('.fi-wi-chart svg path');
    expect(css).toContain('transform-box: fill-box');
    expect(css).toContain('.fi-ta-skeleton-bar::after');
    expect(css).toContain('.fi-toggle .fi-toggle-knob');
    expect(css).toContain('animation-play-state: paused');
    expect(css).toContain("data-placement^='top'");
  });
  it('reduced motion kills delays and every VT pseudo', () => {
    expect(css).toContain('animation-delay: 0ms !important');
    expect(css).toContain('::view-transition-group(fi-main)');
    expect(css).toContain('::view-transition-old(fi-shared-media)');
  });
});
