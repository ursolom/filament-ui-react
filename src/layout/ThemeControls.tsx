/**
 * Dark/light/system + RTL toggles for the app shell.
 *
 * Specs: PANEL_ARCHITECTURE.md §1 (dark mode on, switcher on,
 * default mode system), RESPONSIVE_LAYOUTS.md §2 (RTL via logical
 * properties; drawer/chevrons mirror, no separate RTL stylesheet),
 * DEMO-PANEL-001 (dark-mode toggle in the sidebar chrome,
 * placement INFERRED).
 *
 * Wired to the existing theme system (src/tokens/theme.ts):
 * applyThemeMode persists localStorage['filament:theme:mode'],
 * applyTextDirection sets <html dir>. The theme *variant*
 * (Demo Blue/Albert Sans vs production Amber/Inter) is per-panel
 * config, applied by AppShell — not a user toggle.
 *
 * TODO-VERIFY: direction persistence key is not in the specs; the
 * key below mirrors the theme-mode key shape only.
 */

import { useEffect, useState } from 'react';
import { Icon } from '../components/primitives';
import { MotionControls } from './MotionControls';
import { withThemeTransition } from './motion';
import {
  applyTextDirection,
  applyThemeMode,
  readStoredThemeMode,
  type TextDirection,
  type ThemeMode,
} from '../tokens/theme';

const DIRECTION_STORAGE_KEY = 'filament:layout:direction';

function readStoredDirection(): TextDirection {
  try {
    return window.localStorage.getItem(DIRECTION_STORAGE_KEY) === 'rtl'
      ? 'rtl'
      : 'ltr';
  } catch {
    return 'ltr';
  }
}

const MODES: { mode: ThemeMode; label: string; icon: string }[] = [
  { mode: 'light', label: 'Light', icon: 'o-sun' },
  { mode: 'dark', label: 'Dark', icon: 'o-moon' },
  { mode: 'system', label: 'System', icon: 'o-computer-desktop' },
];

export interface ThemeControlsProps {
  /** Icon-only rendering inside the collapsed 72px rail. */
  collapsed?: boolean;
  /** RTL direction toggle; off by default (not in the official
      user menu — profile / theme / sign out only). */
  showDirectionToggle?: boolean;
  className?: string;
}

export function ThemeControls({
  collapsed = false,
  showDirectionToggle = false,
  className = '',
}: ThemeControlsProps) {
  const [mode, setMode] = useState<ThemeMode>(() =>
    typeof window !== 'undefined' ? readStoredThemeMode() : 'system',
  );
  const [direction, setDirection] = useState<TextDirection>(() =>
    typeof window !== 'undefined' ? readStoredDirection() : 'ltr',
  );

  useEffect(() => {
    applyThemeMode(mode, true);
  }, [mode]);

  // System mode follows the OS preference live (DARK_MODE behaviour
  // in src/tokens/theme.ts resolveIsDark).
  useEffect(() => {
    if (mode !== 'system' || typeof window === 'undefined') {
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyThemeMode('system', false);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, [mode]);

  useEffect(() => {
    applyTextDirection(direction);
    try {
      window.localStorage.setItem(DIRECTION_STORAGE_KEY, direction);
    } catch {
      // Storage unavailable — visual direction still applied.
    }
  }, [direction]);

  return (
    <div
      className={`fi-layout-theme-controls${collapsed ? ' fi-collapsed' : ''} ${className}`.trim()}
    >
      <div
        className="fi-layout-theme-modes"
        role="group"
        aria-label="Theme mode"
      >
        {MODES.map(({ mode: value, label, icon }) => (
          <button
            key={value}
            type="button"
            className={`fi-layout-theme-btn${mode === value ? ' fi-active' : ''}`}
            aria-pressed={mode === value}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              withThemeTransition(
                () => {
                  applyThemeMode(value, true);
                  setMode(value);
                },
                { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
              );
            }}
          >
            <Icon name={icon} size="md" />
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </div>
      <MotionControls collapsed={collapsed} />
      {showDirectionToggle && (
      <button
        type="button"
        className={`fi-layout-theme-btn fi-layout-direction-btn${direction === 'rtl' ? ' fi-active' : ''}`}
        aria-pressed={direction === 'rtl'}
        aria-label="Right-to-left layout"
        title="Right-to-left layout"
        onClick={() =>
          setDirection((current) => (current === 'rtl' ? 'ltr' : 'rtl'))
        }
      >
        <Icon name="o-language" size="md" />
        {!collapsed && <span>RTL</span>}
      </button>
      )}
    </div>
  );
}
