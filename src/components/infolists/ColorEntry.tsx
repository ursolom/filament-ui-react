/**
 * ColorEntry — INFO-005
 *
 * Pinned source:
 * - packages/infolists/src/Components/ColorEntry.php
 * - packages/infolists/resources/css/components/color.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - .fi-in-color: flex w-full gap-1.5; .fi-wrapped -> flex-wrap (canWrapByDefault true).
 * - .fi-in-color-item: size-6 (24x24px) rounded-md (6px) ring-1 gray-950/10 dark white/20.
 * - Copyable focus: ring-2 primary-600/500 cursor-pointer.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon) only. Tokens only.
 */

import { useState } from 'react';
import { Icon } from '../primitives/Icon';
import { EntryPlaceholder, EntryShell } from './EntryShell';
import { copyEntryText, isEmptyEntryValue, type BaseEntryProps } from './types';

export interface ColorEntryProps extends BaseEntryProps {
  /** Single CSS color string or array of color strings */
  value: string | readonly string[] | null | undefined;
  /** Enable click-to-copy on swatches (cursor-pointer) */
  copyable?: boolean;
  /** Copy feedback text (default 'Copied') */
  copyMessage?: string;
  /** Allow swatches to wrap in narrow columns (default true) */
  wrap?: boolean;
}

export function ColorEntry({
  value,
  copyable = false,
  copyMessage = 'Copied',
  wrap = true,
  placeholder = '—',
  ...shellProps
}: ColorEntryProps) {
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  const colors = Array.isArray(value)
    ? value.filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
    : typeof value === 'string' && value.trim().length > 0
      ? [value]
      : [];

  if (isEmptyEntryValue(colors)) {
    return (
      <EntryShell {...shellProps}>
        <EntryPlaceholder>{placeholder}</EntryPlaceholder>
      </EntryShell>
    );
  }

  const handleCopy = async (colorVal: string) => {
    const ok = await copyEntryText(colorVal);
    if (ok) {
      setCopiedColor(colorVal);
      window.setTimeout(() => setCopiedColor(null), 1800);
    }
  };

  return (
    <EntryShell {...shellProps}>
      <div className="flex flex-wrap items-center gap-2">
        <div
          className={['fi-in-color', wrap ? 'fi-wrapped' : ''].filter(Boolean).join(' ')}
        >
          {colors.map((colorVal, idx) =>
            copyable ? (
              <button
                key={`${colorVal}-${idx}`}
                type="button"
                className="fi-in-color-item fi-copyable border-0 p-0"
                style={{ backgroundColor: colorVal }}
                title={`Copy ${colorVal}`}
                aria-label={`Copy color ${colorVal}`}
                onClick={() => handleCopy(colorVal)}
              />
            ) : (
              <span
                key={`${colorVal}-${idx}`}
                className="fi-in-color-item"
                style={{ backgroundColor: colorVal }}
                title={colorVal}
                aria-label={colorVal}
              />
            )
          )}
        </div>

        {copiedColor && (
          <span className="fi-in-copy-feedback" role="status" aria-live="polite">
            <Icon name="check" size="xs" />
            {copyMessage}: {copiedColor}
          </span>
        )}
      </div>
    </EntryShell>
  );
}
