/**
 * InputCheckbox — PRIM-015-001
 *
 * Source:
 * - packages/support/resources/views/components/input/checkbox.blade.php
 * - packages/support/resources/css/components/input/checkbox.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - size-4 (16px), rounded (4px), appearance-none checkbox with SVG check & indeterminate dash.
 * - indeterminate must be assigned via DOM ref (React has no HTML indeterminate attribute).
 * - Focus ring: 2px primary-600/500 when unchecked; 50% opacity when checked/indeterminate.
 * - Invalid (valid=false): danger-600/500 ring and checked/indeterminate fill swap.
 * - Disabled: pointer-events-none, gray-50/transparent surface, gray-400/600 when checked/indeterminate.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only (spec-quoted SVG data-URIs live in primitives.css).
 */

import {
  forwardRef,
  useEffect,
  useRef,
  type InputHTMLAttributes,
  type MutableRefObject,
} from 'react';

export interface InputCheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Marks checkbox valid (true) or invalid with danger ring/fill (false) */
  valid?: boolean;
  /** Synchronizes native HTMLInputElement.indeterminate DOM property */
  indeterminate?: boolean;
}

export const InputCheckbox = forwardRef<HTMLInputElement, InputCheckboxProps>(
  function InputCheckbox(
    { valid = true, indeterminate = false, className = '', ...rest },
    forwardedRef
  ) {
    const innerRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const setRefs = (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        (forwardedRef as MutableRefObject<HTMLInputElement | null>).current =
          node;
      }
    };

    const classes = [
      'fi-checkbox-input',
      !valid ? 'fi-invalid' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <input
        ref={setRefs}
        type="checkbox"
        className={classes}
        aria-invalid={!valid || undefined}
        {...rest}
      />
    );
  }
);
