/**
 * Input — PRIM-014-001
 *
 * Source:
 * - packages/support/resources/views/components/input/index.blade.php
 * - packages/support/resources/css/components/input/index.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Bare borderless <input> meant to sit inside InputWrapper (PRIM-019-001).
 * - Padding 12px x 6px (px-3 py-1.5), 14px/24px (text-sm leading-6).
 * - inlinePrefix removes start padding (ps-0); inlineSuffix removes end padding (pe-0).
 * - Alignment classes: fi-align-center | fi-align-end | fi-align-left | fi-align-right | fi-align-justify.
 * - Disabled Safari override via -webkit-text-fill-color; iOS 16px zoom guard;
 *   date/time 1% white bg; range width calc(100% - 1.5rem).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { forwardRef, type InputHTMLAttributes } from 'react';

export type InputAlignment =
  | 'start'
  | 'center'
  | 'end'
  | 'left'
  | 'right'
  | 'justify';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Removes start padding (ps-0) when paired with an inline prefix in InputWrapper */
  inlinePrefix?: boolean;
  /** Removes end padding (pe-0) when paired with an inline suffix in InputWrapper */
  inlineSuffix?: boolean;
  /** Text alignment modifier (default 'start') */
  align?: InputAlignment;
}

const ALIGN_CLASS_MAP: Record<Exclude<InputAlignment, 'start'>, string> = {
  center: 'fi-align-center',
  end: 'fi-align-end',
  left: 'fi-align-left',
  right: 'fi-align-right',
  justify: 'fi-align-justify',
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    inlinePrefix = false,
    inlineSuffix = false,
    align = 'start',
    type = 'text',
    className = '',
    ...rest
  },
  ref
) {
  const classes = [
    'fi-input',
    inlinePrefix ? 'fi-input-has-inline-prefix' : '',
    inlineSuffix ? 'fi-input-has-inline-suffix' : '',
    align !== 'start' ? ALIGN_CLASS_MAP[align] : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return <input ref={ref} type={type} className={classes} {...rest} />;
});
