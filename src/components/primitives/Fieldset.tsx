/**
 * Fieldset — PRIM-011-001
 *
 * Source:
 * - packages/support/resources/views/components/fieldset.blade.php
 * - packages/support/resources/css/components/fieldset.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Native <fieldset>/<legend> semantic grouping.
 * - Contained (default): rounded-xl border border-gray-200 p-6 dark:border-white/10
 *   (real border, not ring; no background or shadow).
 * - Not contained: border-0 p-0 pt-6.
 * - Legend: -ms-2 px-2 text-sm leading-6 font-medium text-gray-950 dark:text-white
 *   (negative margin + padding sits cleanly across top border gap).
 * - Required mark: text-danger-600 dark:text-danger-400 font-medium, aria-hidden="true".
 * - labelHidden renders legend with sr-only.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import type { FieldsetHTMLAttributes, ReactNode } from 'react';

export interface FieldsetProps
  extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  /** Legend label text/node */
  label?: ReactNode;
  /** Visually hides legend while keeping it announced by assistive tech */
  labelHidden?: boolean;
  /** Displays danger-colored aria-hidden required asterisk */
  required?: boolean;
  /** Bordered container chrome (default true) */
  contained?: boolean;
  /** Grouped form fields */
  children: ReactNode;
}

export function Fieldset({
  label,
  labelHidden = false,
  required = false,
  contained = true,
  className = '',
  children,
  ...rest
}: FieldsetProps) {
  const classes = [
    'fi-fieldset',
    !contained ? 'fi-fieldset-not-contained' : '',
    labelHidden ? 'fi-fieldset-label-hidden' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <fieldset className={classes} {...rest}>
      {label !== undefined && (
        <legend className="fi-fieldset-legend">
          {label}
          {required && (
            <>
              {' '}
              <span
                className="fi-fieldset-label-required-mark"
                aria-hidden="true"
              >
                *
              </span>
            </>
          )}
        </legend>
      )}
      {children}
    </fieldset>
  );
}
