/**
 * InputSelect — PRIM-018-001
 *
 * Source:
 * - packages/support/resources/views/components/input/select.blade.php
 * - packages/support/resources/css/components/input/select.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Native <select> layer only, designed to sit inside InputWrapper (PRIM-019-001).
 * - Rich searchable/multi/async select is Phase 3 FORM-003-001 (not part of this primitive).
 * - Padding py-1.5 ps-3 pe-8 (reserves 32px for chevron SVG), inlinePrefix removes ps-0.
 * - Chevron SVG positioned at right 0.5rem center (mirrored to left 0.5rem center in RTL).
 * - Option/optgroup dropdown surface bg-white / dark:bg-gray-900.
 * - Safari disabled -webkit-text-fill-color override and iOS 16px zoom guard.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only (chevron SVG data-URI quoted verbatim from select.css in primitives.css).
 */

import { forwardRef, type SelectHTMLAttributes } from 'react';

export interface InputSelectProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Removes start padding (ps-0) when paired with an inline prefix in InputWrapper */
  inlinePrefix?: boolean;
  /** Accepted for parity with InputWrapper consumers; native select reserves pe-8 for chevron */
  inlineSuffix?: boolean;
}

export const InputSelect = forwardRef<HTMLSelectElement, InputSelectProps>(
  function InputSelect(
    {
      inlinePrefix = false,
      inlineSuffix: _inlineSuffix = false,
      className = '',
      children,
      ...rest
    },
    ref
  ) {
    const classes = [
      'fi-select-input',
      inlinePrefix ? 'fi-select-input-has-inline-prefix' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <select ref={ref} className={classes} {...rest}>
        {children}
      </select>
    );
  }
);
