/** Classic/Smooth motion modes + s- solid icon prefix. */
import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Icon, registerIcons } from '../src/components/primitives/Icon';
import {
  EyeIcon as OutlineEyeIcon,
  EyeSlashIcon as OutlineEyeSlashIcon,
} from '@heroicons/react/24/outline';
import {
  EyeIcon as MiniEyeIcon,
  EyeSlashIcon as MiniEyeSlashIcon,
} from '@heroicons/react/20/solid';
import { MotionControls } from '../src/layout/MotionControls';
import {
  applyMotionMode,
  initSharedElementMorph,
  initSlidingIndicators,
  isSmoothActive,
  prefersReducedMotion,
  readStoredMotionMode,
  withPageTransition,
  withThemeTransition,
  MOTION_STORAGE_KEY,
} from '../src/layout/motion';
import { usePathname } from '../src/layout/router';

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
    // Consumer-passed names are registered explicitly now; the
    // registry no longer ships every glyph with a lone Icon.
    registerIcons({
      outline: { EyeIcon: OutlineEyeIcon, EyeSlashIcon: OutlineEyeSlashIcon },
      mini: { EyeIcon: MiniEyeIcon, EyeSlashIcon: MiniEyeSlashIcon },
    });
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

const sleep = (ms: number) =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });

function mockViewTransition(
  impl?: (update: (() => void) | { update: () => void }) => unknown,
) {
  const start = vi.fn(
    impl ??
      ((update: (() => void) | { update: () => void }) => {
        if (typeof update === 'function') update();
        else update.update();
        return { finished: Promise.resolve() };
      }),
  );
  (document as unknown as { startViewTransition?: unknown }).startViewTransition =
    start;
  return start;
}

function clearViewTransition() {
  delete (document as unknown as { startViewTransition?: unknown })
    .startViewTransition;
  delete document.documentElement.dataset.navDirection;
  delete document.documentElement.dataset.themeTransition;
  applyMotionMode('classic');
}

describe('view transition robustness', () => {
  it('rapid same-direction navigation keeps the second direction', async () => {
    const finishes: (() => void)[] = [];
    mockViewTransition((update) => {
      if (typeof update === 'function') update();
      else update.update();
      return {
        finished: new Promise<void>((resolve) => finishes.push(resolve)),
        ready: Promise.reject(new Error('skipped')),
        updateCallbackDone: Promise.resolve(),
      };
    });
    applyMotionMode('smooth');
    withPageTransition(() => {}, 'forward');
    withPageTransition(() => {}, 'forward');
    expect(document.documentElement.dataset.navDirection).toBe('forward');
    finishes[0]();
    await sleep(0);
    // First cleanup must not clear the second transition's state.
    expect(document.documentElement.dataset.navDirection).toBe('forward');
    finishes[1]();
    await sleep(0);
    expect(document.documentElement.dataset.navDirection).toBeUndefined();
    clearViewTransition();
  });

  it('dictionary-form failure does not run navigation twice', () => {
    let calls = 0;
    mockViewTransition((update) => {
      calls += 1;
      if (typeof update !== 'function') {
        update.update();
        throw new Error('types unsupported');
      }
      update();
      return { finished: Promise.resolve() };
    });
    applyMotionMode('smooth');
    const update = vi.fn();
    withPageTransition(update, 'forward');
    expect(update).toHaveBeenCalledOnce();
    expect(calls).toBe(1);
    clearViewTransition();
  });

  it('theme transition failure still applies the theme, NaN origin sanitised', () => {
    mockViewTransition(() => {
      throw new Error('no transition');
    });
    applyMotionMode('smooth');
    const update = vi.fn();
    withThemeTransition(update, { x: Number.NaN, y: -50 });
    expect(update).toHaveBeenCalledOnce();
    expect(document.documentElement.dataset.themeTransition).toBeUndefined();
    clearViewTransition();
  });

  it('duplicate heading names are suppressed during the transition', async () => {
    render(
      <div>
        <h1 className="fi-layout-header-heading">One</h1>
        <h1 className="fi-page-heading">Two</h1>
      </div>,
    );
    let suppressedDuring = '';
    mockViewTransition((update) => {
      suppressedDuring =
        document.querySelectorAll('h1')[1].style.viewTransitionName;
      if (typeof update === 'function') update();
      else update.update();
      return { finished: Promise.resolve() };
    });
    applyMotionMode('smooth');
    withPageTransition(() => {}, 'sibling');
    expect(suppressedDuring).toBe('none');
    await sleep(0);
    expect(document.querySelectorAll('h1')[1].style.viewTransitionName).toBe('');
    clearViewTransition();
  });
});

describe('sliding indicators + shared morph', () => {
  it('FLIP waits for the active class and uses top-left origin', async () => {
    const { container } = render(
      <div className="fi-tabs">
        <button type="button" className="fi-tabs-item fi-active">A</button>
        <button type="button" className="fi-tabs-item">B</button>
      </div>,
    );
    const tabs = container.querySelector('.fi-tabs') as HTMLElement;
    const [a, b] = Array.from(
      container.querySelectorAll<HTMLElement>('.fi-tabs-item'),
    );
    const rect = (left: number, width: number) =>
      ({
        left, top: 0, width, height: 32, right: left + width, bottom: 32,
        x: left, y: 0, toJSON: () => ({}),
      }) as DOMRect;
    vi.spyOn(tabs, 'getBoundingClientRect').mockReturnValue(rect(0, 200));
    vi.spyOn(a, 'getBoundingClientRect').mockReturnValue(rect(0, 60));
    vi.spyOn(b, 'getBoundingClientRect').mockReturnValue(rect(70, 90));
    const animate = vi.fn();
    b.animate = animate as typeof b.animate;
    b.getAnimations = () => [];
    applyMotionMode('smooth');
    const stop = initSlidingIndicators();
    fireEvent.click(b);
    // Active class moves after the first frame (async state).
    await sleep(30);
    act(() => {
      a.classList.remove('fi-active');
      b.classList.add('fi-active');
    });
    await sleep(30);
    expect(animate).toHaveBeenCalledOnce();
    const keyframes = animate.mock.calls[0][0] as Record<string, string>[];
    expect(keyframes[0].transform).toContain('translate(-70px, 0px)');
    expect(keyframes[0].transform).toContain('scale(0.666');
    expect(keyframes[0].transformOrigin).toBe('0 0');
    stop();
    applyMotionMode('classic');
  });

  it('shared morph ignores modified clicks', () => {
    render(
      <table><tbody>
        <tr className="fi-ta-row"><td><span>Record</span></td></tr>
      </tbody></table>,
    );
    applyMotionMode('smooth');
    const stop = initSharedElementMorph();
    const cell = screen.getByText('Record');
    fireEvent.click(cell, { ctrlKey: true });
    expect(cell.style.viewTransitionName).toBe('');
    fireEvent.click(cell);
    expect(cell.style.viewTransitionName).toBe('fi-shared-record');
    stop();
    expect(cell.style.viewTransitionName).toBe('');
    applyMotionMode('classic');
  });

  it('reduced-motion preference is explained on the Smooth toggle', () => {
    const original = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as typeof window.matchMedia;
    render(<MotionControls />);
    expect(
      screen.getByRole('button', { name: /paused by reduced-motion/ }),
    ).toBeTruthy();
    window.matchMedia = original;
  });
});

describe('router transitions', () => {
  function Harness() {
    const [pathname, navigate] = usePathname();
    return (
      <div>
        <span data-testid="path">{pathname}</span>
        <button type="button" onClick={() => navigate('/admin/a')}>A</button>
        <button type="button" onClick={() => navigate('/admin/b')}>B</button>
      </div>
    );
  }

  it('same-path click does not replay a transition; forward pop is not back', async () => {
    window.history.pushState(null, '', '/admin/a');
    const types: (string[] | undefined)[] = [];
    mockViewTransition((update) => {
      types.push(
        typeof update === 'function'
          ? undefined
          : (update as { types?: string[] }).types,
      );
      if (typeof update === 'function') update();
      else update.update();
      return { finished: Promise.resolve() };
    });
    applyMotionMode('smooth');
    render(<Harness />);
    fireEvent.click(screen.getByText('B'));
    expect(types).toEqual([['fi-nav-sibling']]);
    fireEvent.click(screen.getByText('B'));
    // Re-clicking the active page: no second transition.
    expect(types).toHaveLength(1);
    // Browser Back to /admin/a, then Forward to /admin/b.
    act(() => {
      window.history.pushState(null, '', '/admin/a');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(types.at(-1)).toEqual(['fi-nav-back']);
    act(() => {
      window.history.pushState(null, '', '/admin/b');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(types.at(-1)).toEqual(['fi-nav-sibling']);
    await sleep(0);
    clearViewTransition();
  });
});
