/** Smooth deepening: caret math, nav direction, KPI count-up parsing. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  inputCaretPosition,
  maskPasswordText,
  textareaCaretPosition,
  wrapLineStarts,
  type CaretBoxMetrics,
} from '../src/components/forms/SmoothCaret';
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
