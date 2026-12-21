/**
 * InputOneTimeCode — PRIM-016-001
 *
 * Source:
 * - packages/support/resources/views/components/input/one-time-code.blade.php
 * - packages/support/resources/css/components/input/one-time-code.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - role="group" container with default length=6, gap-2.
 * - Hidden <input> holds the full concatenated string value.
 * - Digit boxes: h-11 w-10 (44x40px), rounded-lg, mono text-base font-medium, centered.
 * - Keyboard/paste behavior: auto-advance, Backspace retreat, ArrowLeft/ArrowRight navigation,
 *   full-code paste distribution, digits-only filter, per-digit aria-label.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import {
  useRef,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
} from 'react';

export interface InputOneTimeCodeProps {
  /** Controlled full OTP string value (digits only) */
  value: string;
  /** Change handler called with the updated OTP string */
  onChange: (value: string) => void;
  /** Number of digit input boxes (default 6) */
  length?: number;
  /** Disables all digit boxes */
  disabled?: boolean;
  /** Autofocuses the first digit box on mount */
  autoFocus?: boolean;
  /** Accessible group label (default 'One-time code') */
  ariaLabel?: string;
  /** Name attribute for the hidden aggregate input */
  name?: string;
  /** Optional container id */
  id?: string;
  /** Optional container className */
  className?: string;
}

function sanitizeDigits(raw: string): string {
  return raw.replace(/\D+/g, '');
}

export function InputOneTimeCode({
  value,
  onChange,
  length = 6,
  disabled = false,
  autoFocus = false,
  ariaLabel = 'One-time code',
  name,
  id,
  className = '',
}: InputOneTimeCodeProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const normalizedValue = sanitizeDigits(value).slice(0, length);

  const digits = Array.from(
    { length },
    (_, index) => normalizedValue[index] ?? ''
  );

  const commitDigits = (nextDigits: string[]) => {
    onChange(nextDigits.join(''));
  };

  const focusIndex = (index: number) => {
    const bounded = Math.max(0, Math.min(length - 1, index));
    inputRefs.current[bounded]?.focus();
  };

  const handleDigitChange = (
    index: number,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const rawDigits = sanitizeDigits(event.target.value);

    if (!rawDigits) {
      const next = [...digits];
      next[index] = '';
      commitDigits(next);
      return;
    }

    const next = [...digits];
    if (rawDigits.length > 1) {
      for (let offset = 0; offset < rawDigits.length && index + offset < length; offset += 1) {
        next[index + offset] = rawDigits[offset];
      }
      commitDigits(next);
      focusIndex(Math.min(index + rawDigits.length, length - 1));
      return;
    }

    next[index] = rawDigits[0];
    commitDigits(next);
    if (index < length - 1) {
      focusIndex(index + 1);
    }
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === 'Backspace') {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = '';
        commitDigits(next);
      } else if (index > 0) {
        next[index - 1] = '';
        commitDigits(next);
        focusIndex(index - 1);
      }
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusIndex(index - 1);
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusIndex(index + 1);
    }
  };

  const handlePaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>
  ) => {
    event.preventDefault();
    const pasted = sanitizeDigits(event.clipboardData.getData('text'));
    if (!pasted) {
      return;
    }

    const startIndex = pasted.length >= length ? 0 : index;
    const next = [...digits];
    for (let offset = 0; offset < pasted.length && startIndex + offset < length; offset += 1) {
      next[startIndex + offset] = pasted[offset];
    }
    commitDigits(next);
    focusIndex(Math.min(startIndex + pasted.length - 1, length - 1));
  };

  return (
    <div
      id={id}
      role="group"
      aria-label={ariaLabel}
      className={`fi-one-time-code-input-ctn ${className}`.trim()}
    >
      <input type="hidden" name={name} value={normalizedValue} />

      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            inputRefs.current[index] = node;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          value={digit}
          disabled={disabled}
          autoFocus={autoFocus && index === 0}
          aria-label={`Digit ${index + 1} of ${length}`}
          className="fi-one-time-code-input-digit"
          onChange={(event) => handleDigitChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onFocus={(event) => event.currentTarget.select()}
        />
      ))}
    </div>
  );
}
