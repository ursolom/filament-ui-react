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
  useEffect,
  useRef,
  useState,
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
  /** Read-only: boxes stay focusable/selectable but cannot be edited
   *  (distinct from disabled, which removes them from tab order) */
  readOnly?: boolean;
  /** Placeholder shown in empty boxes; a multi-char string is
   *  distributed one character per box */
  placeholder?: string;
  /** Id of helper/error text describing the group */
  ariaDescribedBy?: string;
  /** Marks the group invalid (aria-invalid on group + boxes) */
  ariaInvalid?: boolean;
  /** Id of the element labelling the group (alternative to ariaLabel) */
  ariaLabelledBy?: string;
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
  readOnly = false,
  placeholder,
  ariaDescribedBy,
  ariaInvalid,
  ariaLabelledBy,
}: InputOneTimeCodeProps) {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  // Ctrl/Cmd+A selects the whole code (all boxes highlighted);
  // Delete/Backspace then clears every digit, typing replaces it.
  const [allSelected, setAllSelected] = useState(false);
  const normalizedValue = sanitizeDigits(value).slice(0, length);

  // Positional digit state: clearing a middle box must not shift the
  // remaining digits left (the joined string value cannot represent
  // gaps). External value changes resync; our own emissions don't.
  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length }, (_, index) => normalizedValue[index] ?? ''),
  );
  const lastEmittedRef = useRef<string | null>(null);
  useEffect(() => {
    if (normalizedValue !== lastEmittedRef.current) {
      setDigits(
        Array.from({ length }, (_, index) => normalizedValue[index] ?? ''),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [normalizedValue, length]);

  const commitDigits = (nextDigits: string[]) => {
    setDigits(nextDigits);
    lastEmittedRef.current = nextDigits.join('');
    onChange(nextDigits.join(''));
  };

  const focusIndex = (index: number) => {
    const bounded = Math.max(0, Math.min(length - 1, index));
    const input = inputRefs.current[bounded];
    input?.focus();
    input?.select();
  };

  const handleDigitChange = (
    index: number,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    if (readOnly) return;
    const rawDigits = sanitizeDigits(event.target.value);

    if (allSelected && rawDigits) {
      setAllSelected(false);
      const next = Array.from({ length }, () => '');
      for (let offset = 0; offset < rawDigits.length && offset < length; offset += 1) {
        next[offset] = rawDigits[offset];
      }
      commitDigits(next);
      focusIndex(Math.min(rawDigits.length, length - 1));
      return;
    }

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
    if (
      readOnly &&
      ['Backspace', 'Delete'].includes(event.key)
    ) {
      event.preventDefault();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      setAllSelected(true);
      focusIndex(0);
      return;
    }

    if (allSelected && (event.key === 'Delete' || event.key === 'Backspace')) {
      event.preventDefault();
      setAllSelected(false);
      commitDigits(Array.from({ length }, () => ''));
      focusIndex(0);
      return;
    }

    if (event.key === 'Escape' && allSelected) {
      setAllSelected(false);
      return;
    }

    if (event.key === 'Delete') {
      event.preventDefault();
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        commitDigits(next);
      }
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      focusIndex(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      focusIndex(length - 1);
      return;
    }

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
      setAllSelected(false);
      focusIndex(index - 1);
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setAllSelected(false);
      focusIndex(index + 1);
    }
  };

  const handlePaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>
  ) => {
    event.preventDefault();
    if (readOnly) return;
    const pasted = sanitizeDigits(event.clipboardData.getData('text'));
    if (!pasted) {
      return;
    }

    setAllSelected(false);
    const startIndex = pasted.length >= length || allSelected ? 0 : index;
    const next = allSelected ? Array.from({ length }, () => '') : [...digits];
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
      aria-label={ariaLabelledBy ? undefined : ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-invalid={ariaInvalid || undefined}
      className={`fi-one-time-code-input-ctn ${className}`.trim()}
    >
      <input type="hidden" name={name} value={digits.join('')} />

      {Array.from({ length }, (_, index) => digits[index] ?? '').map((digit, index) => (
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
          readOnly={readOnly}
          placeholder={
            placeholder
              ? placeholder.length > 1
                ? placeholder[index]
                : placeholder
              : undefined
          }
          aria-describedby={ariaDescribedBy}
          aria-invalid={ariaInvalid || undefined}
          autoFocus={autoFocus && index === 0}
          aria-label={`Digit ${index + 1} of ${length}`}
          className={`fi-one-time-code-input-digit${allSelected ? ' fi-selected' : ''}`}
          onChange={(event) => handleDigitChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={(event) => handlePaste(index, event)}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={(event) => {
            // Leaving the group drops the select-all state.
            if (!event.currentTarget.parentElement?.contains(event.relatedTarget as Node | null)) {
              setAllSelected(false);
            }
          }}
        />
      ))}
    </div>
  );
}
