/**
 * Classic / Smooth motion toggle (وضع سلس).
 * Rendered inside the user-menu dropdown next to ThemeControls
 * and in the gallery docs top nav. Classic is the default and
 * leaves the pixel-parity Filament behaviour untouched.
 */

import { useMotionMode, usePrefersReducedMotion, type MotionMode } from './motion';

// No Icon import here: DocsTopNav is in the initial chunk and
// @heroicons would add ~150 kB gzip to it. Inline SVG only.
const MODES: { mode: MotionMode; label: string; path: string }[] = [
  { mode: 'classic', label: 'Classic', path: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { mode: 'smooth', label: 'Smooth', path: 'M13 2 4.5 13.5H11L9.5 22 19 10h-6.5z' },
];

export function MotionControls({
  collapsed = false,
  labeled = false,
  className = '',
}: {
  collapsed?: boolean;
  labeled?: boolean;
  className?: string;
}) {
  const [mode, setMode] = useMotionMode();
  // Smooth can be the chosen mode while the OS reduced-motion
  // preference keeps it from animating; say so on the toggle
  // instead of looking broken.
  const reducedMotion = usePrefersReducedMotion();
  return (
    <div
      className={`fi-layout-theme-controls fi-layout-motion-controls${labeled ? ' fi-labeled' : ''} ${className}`.trim()}
    >
      {labeled && <span className="fi-layout-controls-label">Motion</span>}
      <div
        className="fi-layout-theme-modes"
        role="group"
        aria-label="Motion mode"
      >
        {MODES.map(({ mode: value, label, path }) => (
          <button
            key={value}
            type="button"
            className={`fi-layout-theme-btn${mode === value ? ' fi-active' : ''}`}
            aria-pressed={mode === value}
            aria-label={
              value === 'smooth' && reducedMotion
                ? 'Smooth motion (paused by reduced-motion preference)'
                : `${label} motion`
            }
            title={
              value === 'smooth' && reducedMotion
                ? 'Smooth motion (paused by reduced-motion preference)'
                : `${label} motion`
            }
            onClick={() => setMode(value)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="fi-icon"><path d={path} strokeLinejoin="round" /></svg>
            {(!collapsed || labeled) && <span>{label}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
