/** Classic/Smooth motion modes + s- solid icon prefix. */
import { readFileSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Icon } from '../src/components/primitives/Icon';
import { MotionControls } from '../src/layout/MotionControls';
import {
  applyMotionMode,
  isSmoothActive,
  prefersReducedMotion,
  readStoredMotionMode,
  withPageTransition,
  MOTION_STORAGE_KEY,
} from '../src/layout/motion';

const read = (path: string) => readFileSync(path, 'utf8');

describe('motion modes', () => {
  it('defaults to classic and persists smooth', () => {
    expect(readStoredMotionMode()).toBe('classic');
    applyMotionMode('smooth');
    expect(document.documentElement.dataset.motion).toBe('smooth');
    expect(localStorage.getItem(MOTION_STORAGE_KEY)).toBe('smooth');
    expect(readStoredMotionMode()).toBe('smooth');
    applyMotionMode('classic');
    expect(document.documentElement.dataset.motion).toBe('classic');
  });

  it('toggle UI switches mode with aria-pressed', () => {
    render(<MotionControls />);
    const smooth = screen.getByRole('button', { name: 'Smooth motion' });
    const classic = screen.getByRole('button', { name: 'Classic motion' });
    expect(classic).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(smooth);
    expect(smooth).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.motion).toBe('smooth');
    fireEvent.click(classic);
    expect(document.documentElement.dataset.motion).toBe('classic');
  });

  it('prefers-reduced-motion disables smooth + view transitions', () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as typeof window.matchMedia;
    applyMotionMode('smooth');
    expect(prefersReducedMotion()).toBe(true);
    expect(isSmoothActive()).toBe(false);
    const update = vi.fn();
    withPageTransition(update);
    expect(update).toHaveBeenCalledOnce();
    window.matchMedia = original;
    applyMotionMode('classic');
  });

  it('classic mode: every smooth rule is scoped, CSS imported last', () => {
    const css = read('src/layout/motion.css');
    const unscoped = css
      .split('\n')
      .filter((line) => line.startsWith('.fi-') || line.startsWith('html {'));
    expect(unscoped).toEqual([]);
    expect(css).toContain("html[data-motion='smooth']");
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('::view-transition-new(root)');
    const index = read('src/index.css');
    expect(index.trimEnd().endsWith('@import "./layout/motion.css";')).toBe(true);
  });

  it('page transition uses startViewTransition only in smooth', () => {
    const start = vi.fn(
      (update: (() => void) | { update: () => void; types?: string[] }) => {
        if (typeof update === 'function') update();
        else update.update();
        return { finished: Promise.resolve() };
      },
    );
    (document as unknown as { startViewTransition?: unknown }).startViewTransition = start;
    const update = vi.fn();
    applyMotionMode('classic');
    withPageTransition(update);
    expect(start).not.toHaveBeenCalled();
    applyMotionMode('smooth');
    withPageTransition(update);
    expect(start).toHaveBeenCalledOnce();
    expect(update).toHaveBeenCalledTimes(2);
    delete (document as unknown as { startViewTransition?: unknown }).startViewTransition;
    applyMotionMode('classic');
  });
});

describe('solid icon prefix', () => {
  it("s-eye / s-eye-slash resolve to real solid icons", () => {
    const { container, rerender } = render(<Icon name="s-eye" />);
    expect(container.querySelector('svg')).not.toBeNull();
    rerender(<Icon name="s-eye-slash" />);
    expect(container.querySelector('svg')).not.toBeNull();
    rerender(<Icon name="heroicon-s-eye" />);
    expect(container.querySelector('svg')).not.toBeNull();
    rerender(<Icon name="o-eye" />);
    expect(container.querySelector('svg')).not.toBeNull();
  });
});
