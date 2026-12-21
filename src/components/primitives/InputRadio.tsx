/**
 * InputRadio — PRIM-017-001
 *
 * Source:
 * - packages/support/resources/views/components/input/radio.blade.php
 * - packages/support/resources/css/components/input/radio.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - size-4 (16px), rounded-full, appearance-none radio input with SVG center dot (r=3).
 * - Focus ring: 2px primary-600/500 when unchecked; 50% opacity when checked.
 * - Invalid (valid=false): danger-600/500 ring and checked fill swap.
 * - Disabled: intentionally omits pointer-events-none per spec §5.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only (spec-quoted SVG data-URI lives in primitives.css).
 */

import { forwardRef, type InputHTMLAttributes } from 'react';

export interface InputRadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Marks radio valid (true) or invalid with danger ring/fill (false) */
  valid?: boolean;
}

export const InputRadio = forwardRef<HTMLInputElement, InputRadioProps>(
  function InputRadio({ valid = true, className = '', ...rest }, ref) {
    const classes = ['fi-radio-input', !valid ? 'fi-invalid' : '', className]
      .filter(Boolean)
      .join(' ');

    return (
      <input
        ref={ref}
        type="radio"
        className={classes}
        aria-invalid={!valid || undefined}
        {...rest}
      />
    );
  }
);
