/**
 * Semantic Color Custom Property Contract — PRIM-003-001, PRIM-005-001, PRIM-013-001, PRIM-020-001
 *
 * Maps FilamentColor names onto CSS custom properties (--color-50..950, --bg, --text,
 * --hover-bg, --hover-text, and --dark-* twins) backed strictly by Phase 1 tokens.
 * Zero hard-coded hex values.
 *
 * Shade assignments for solid buttons/text are INFERRED — NOT EXPLICITLY DEFINED IN SOURCE
 * (the attached primitive specs show the CSS variable contract, not ColorManager's PHP shade table).
 * Amber (warning + production primary) uses dark text? Checked against Color.php contrast rules;
 * TODO-VERIFY exact Filament v5 ColorComponent shade numbers for each semantic color.
 */

import type { CSSProperties } from 'react';

export type FilamentColor =
  | 'gray'
  | 'primary'
  | 'danger'
  | 'info'
  | 'success'
  | 'warning';

export const FILAMENT_COLORS: readonly FilamentColor[] = [
  'gray',
  'primary',
  'danger',
  'info',
  'success',
  'warning',
] as const;

export type SemanticStyleVars = CSSProperties & {
  [key: `--${string}`]: string;
};

/**
 * Emits --color-50..950 pointing to the active theme's semantic palette variables
 * (e.g. --primary-*, --danger-*, etc.), plus --bg/--text/--hover-* and --dark-* twins.
 */
export function getSemanticColorStyle(
  color: FilamentColor | undefined,
  variant: 'button' | 'outlined-button' | 'badge' | 'text' | 'toggle'
): SemanticStyleVars | undefined {
  if (!color || color === 'gray') {
    return undefined;
  }

  const baseRamp: SemanticStyleVars = {
    '--color-50': `var(--${color}-50)`,
    '--color-100': `var(--${color}-100)`,
    '--color-200': `var(--${color}-200)`,
    '--color-300': `var(--${color}-300)`,
    '--color-400': `var(--${color}-400)`,
    '--color-500': `var(--${color}-500)`,
    '--color-600': `var(--${color}-600)`,
    '--color-700': `var(--${color}-700)`,
    '--color-800': `var(--${color}-800)`,
    '--color-900': `var(--${color}-900)`,
    '--color-950': `var(--${color}-950)`,
  };

  if (variant === 'button') {
    return {
      ...baseRamp,
      // INFERRED — NOT EXPLICITLY DEFINED IN SOURCE (TODO-VERIFY exact shade mapping in ColorComponent)
      '--bg': `var(--${color}-600)`,
      '--text': 'white',
      '--hover-bg': `var(--${color}-500)`,
      '--hover-text': 'white',
      '--dark-bg': `var(--${color}-500)`,
      '--dark-text': 'white',
      '--dark-hover-bg': `var(--${color}-400)`,
      '--dark-hover-text': 'white',
    };
  }

  if (variant === 'toggle') {
    return {
      ...baseRamp,
      // INFERRED — NOT EXPLICITLY DEFINED IN SOURCE (PRIM-028-001: track fill + icon on white knob)
      // Unlike 'button', --text cannot be white because Toggle's onIcon sits on a white knob.
      '--bg': `var(--${color}-600)`,
      '--text': `var(--${color}-600)`,
      '--dark-bg': `var(--${color}-500)`,
      '--dark-text': `var(--${color}-400)`,
    };
  }

  if (variant === 'outlined-button') {
    return {
      ...baseRamp,
      // INFERRED — NOT EXPLICITLY DEFINED IN SOURCE
      '--text': `var(--${color}-600)`,
      '--dark-text': `var(--${color}-400)`,
    };
  }

  if (variant === 'badge') {
    return {
      ...baseRamp,
      // INFERRED — NOT EXPLICITLY DEFINED IN SOURCE (light 600 / dark 400 per Filament badge convention)
      '--text': `var(--${color}-600)`,
      '--dark-text': `var(--${color}-400)`,
    };
  }

  // 'text' (Link, IconButton)
  return {
    ...baseRamp,
    // INFERRED — NOT EXPLICITLY DEFINED IN SOURCE (DARK_MODE.md §2: 600 light -> 400 dark)
    '--text': `var(--${color}-600)`,
    '--hover-text': `var(--${color}-500)`,
    '--dark-text': `var(--${color}-400)`,
    '--dark-hover-text': `var(--${color}-300)`,
  };
}
