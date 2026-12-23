/**
 * InputWrapper — PRIM-019-001
 *
 * Source:
 * - packages/support/resources/views/components/input/wrapper.blade.php
 * - packages/support/resources/css/components/input/wrapper.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Bordered flex shell providing surface, ring, shadow-sm, radius (8px / rounded-lg),
 *   focus-within ring (suppressed when affix actions hold focus), invalid ring (danger-600/500),
 *   disabled surface (gray-50 light / transparent dark, 10% white ring).
 * - Affix zones: prefix/suffix (divided with hairline border or inline), optional icons
 *   (default gray-400/500 or semantic color var(--color-500)), optional label text, optional actions.
 * - Loading state swaps affix icons for a prefix LoadingIndicator (PRIM-021-001).
 * - Clicking non-action affix area focuses the first focusable control inside content slot.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Icons via @heroicons/react (Icon PRIM-012-001) only. Tokens only.
 */

import { useRef, type MouseEvent, type ReactNode } from 'react';
import { getSemanticColorStyle, type FilamentColor } from './colors';
import { Icon, type IconName } from './Icon';
import { LoadingIndicator } from './LoadingIndicator';

export interface InputWrapperProps {
  /** Text/node label displayed in the prefix zone */
  prefix?: ReactNode;
  /** Text/node label displayed in the suffix zone */
  suffix?: ReactNode;
  /** Heroicon name or alias rendered in the prefix zone */
  prefixIcon?: IconName;
  /** Heroicon name or alias rendered in the suffix zone */
  suffixIcon?: IconName;
  /** Semantic color for the prefix icon */
  prefixIconColor?: FilamentColor;
  /** Semantic color for the suffix icon */
  suffixIconColor?: FilamentColor;
  /** Removes the dividing border after the prefix zone */
  inlinePrefix?: boolean;
  /** Removes the dividing border before the suffix zone */
  inlineSuffix?: boolean;
  /** Action buttons rendered inside the prefix zone (focus-within ring suppressed on focus) */
  prefixActions?: ReactNode;
  /** Action buttons rendered inside the suffix zone (focus-within ring suppressed on focus) */
  suffixActions?: ReactNode;
  /** Marks wrapper valid (true) or invalid with danger ring (false) */
  valid?: boolean;
  /** Marks wrapper disabled */
  disabled?: boolean;
  /** Swaps affix icons for a loading spinner in the prefix zone */
  loading?: boolean;
  /** Optional className on the outer wrapper */
  className?: string;
  /** Main input control slot */
  children: ReactNode;
}

export function InputWrapper({
  prefix,
  suffix,
  prefixIcon,
  suffixIcon,
  prefixIconColor,
  suffixIconColor,
  inlinePrefix = false,
  inlineSuffix = false,
  prefixActions,
  suffixActions,
  valid = true,
  disabled = false,
  loading = false,
  className = '',
  children,
}: InputWrapperProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  const hasPrefix = Boolean(
    prefix || prefixIcon || prefixActions || loading
  );
  const hasSuffix = Boolean(suffix || suffixIcon || suffixActions);

  const focusFirstControl = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) {
      return;
    }
    const target = event.target as HTMLElement;
    if (target.closest('.fi-input-wrp-actions, button, a, input, select, textarea')) {
      return;
    }
    const control = contentRef.current?.querySelector<HTMLElement>(
      'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])'
    );
    control?.focus();
  };

  const prefixIconStyle = getSemanticColorStyle(prefixIconColor, 'text');
  const suffixIconStyle = getSemanticColorStyle(suffixIconColor, 'text');

  const wrapperClasses = [
    'fi-input-wrp',
    !valid ? 'fi-invalid' : '',
    disabled ? 'fi-disabled' : '',
    loading ? 'fi-loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const prefixClasses = [
    'fi-input-wrp-prefix',
    inlinePrefix ? 'fi-inline' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const suffixClasses = [
    'fi-input-wrp-suffix',
    inlineSuffix ? 'fi-inline' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={wrapperClasses} aria-busy={loading || undefined}>
      {hasPrefix && (
        <div
          className={prefixClasses}
          onClick={focusFirstControl}
        >
          {prefixActions && (
            <div className="fi-input-wrp-actions">{prefixActions}</div>
          )}

          {loading && <LoadingIndicator size="md" className="fi-input-wrp-icon" />}

          {prefixIcon && (
            <span
              className={`fi-input-wrp-icon ${prefixIconColor && prefixIconColor !== 'gray' ? 'fi-color' : ''}`.trim()}
              style={prefixIconStyle}
            >
              <Icon name={prefixIcon} size="md" />
            </span>
          )}

          {prefix && <span className="fi-input-wrp-label">{prefix}</span>}
        </div>
      )}

      <div ref={contentRef} className="fi-input-wrp-content-ctn">
        {children}
      </div>

      {hasSuffix && (
        <div
          className={suffixClasses}
          onClick={focusFirstControl}
        >
          {suffix && <span className="fi-input-wrp-label">{suffix}</span>}

          {suffixIcon && (
            <span
              className={`fi-input-wrp-icon ${suffixIconColor && suffixIconColor !== 'gray' ? 'fi-color' : ''}`.trim()}
              style={suffixIconStyle}
            >
              <Icon name={suffixIcon} size="md" />
            </span>
          )}

          {suffixActions && (
            <div className="fi-input-wrp-actions">{suffixActions}</div>
          )}
        </div>
      )}
    </div>
  );
}
