/**
 * LoadingIndicator — PRIM-021-001
 *
 * Source:
 * - packages/support/resources/views/components/loading-indicator.blade.php
 * - packages/support/resources/css/components/loading-indicator.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Universal spinner using a CSS mask SVG (20%-opacity full ring + solid quarter arc)
 *   painted via currentColor (`bg-current`).
 * - motion-safe:animate-spin respects prefers-reduced-motion.
 * - Sized using the Icon size scale (.fi-icon default 20px, .fi-size-xs..2xl).
 * - Forced-colors mode sets CanvasText (ButtonText inside .fi-btn).
 * - Replaces InternalLoadingSpinner placeholder across all primitives.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import type { FilamentIconSize } from '../../tokens/icons';

export interface LoadingIndicatorProps {
  /** Icon size token (default 'md' = 20px via .fi-icon) */
  size?: FilamentIconSize;
  /** Optional additional className */
  className?: string;
}

export function LoadingIndicator({
  size = 'md',
  className = '',
}: LoadingIndicatorProps) {
  const sizeClass = size === 'md' ? '' : `fi-size-${size}`;

  return (
    <span
      aria-hidden="true"
      className={`fi-icon fi-loading-indicator fi-loading-indicator-default ${sizeClass} ${className}`.trim()}
    />
  );
}
