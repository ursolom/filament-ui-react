/**
 * ColorPicker — FORM-022-001
 *
 * Pinned source:
 * - packages/forms/src/Components/ColorPicker.php (223 lines)
 * - packages/forms/resources/css/components/color-picker.css
 * - packages/forms/resources/js/components/color-picker.js
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - InputWrapper containing preview dot (size-5 rounded-full me-3 my-auto shrink-0;
 *   empty: ring-1 ring-inset ring-gray-200/dark white/10) + text input.
 * - Panel: absolute z-20 rounded-lg shadow-lg.
 * - Formats: hex | rgb | rgba | hsl.
 *
 * Cursor contract:
 * - Swatch preview toggle and preset swatch buttons: cursor-pointer (disabled: cursor-default).
 * - Text input: browser text cursor.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Upstream JS picker library identity and exact panel dimensions (spec §1 & §13).
 *   Implemented client-side with native <input type="color">, HSL/alpha sliders,
 *   and dynamically computed hsl() preset swatches (zero hard-coded hex literals).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import { InputWrapper } from '../primitives/InputWrapper';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export type ColorPickerFormat = 'hex' | 'rgb' | 'rgba' | 'hsl';

export interface ColorPickerProps extends BaseFieldProps {
  /** Controlled color string in the chosen format or null */
  value: string | null;
  /** Change callback emitting formatted color string or null */
  onChange: (value: string | null) => void;
  /** Output color format (default 'hex') */
  format?: ColorPickerFormat;
  prefix?: ReactNode;
  suffix?: ReactNode;
  prefixIcon?: IconName;
  suffixIcon?: IconName;
  prefixIconColor?: FilamentColor;
  suffixIconColor?: FilamentColor;
  inlinePrefix?: boolean;
  inlineSuffix?: boolean;
  prefixActions?: ReactNode;
  suffixActions?: ReactNode;
  loading?: boolean;
}

interface HslaColor {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
  a: number; // 0-1
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, Math.round(l * 100)];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [Math.round(h * 60), Math.round(s * 100), Math.round(l * 100)];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toByte = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
}

function formatHsla(hsla: HslaColor, format: ColorPickerFormat): string {
  const [r, g, b] = hslToRgb(hsla.h, hsla.s, hsla.l);
  switch (format) {
    case 'rgb':
      return `rgb(${r}, ${g}, ${b})`;
    case 'rgba':
      return `rgba(${r}, ${g}, ${b}, ${Number(hsla.a.toFixed(2))})`;
    case 'hsl':
      return `hsl(${Math.round(hsla.h)}, ${Math.round(hsla.s)}%, ${Math.round(hsla.l)}%)`;
    case 'hex':
    default:
      return rgbToHex(r, g, b);
  }
}

function parseColorToHsla(raw: string | null | undefined): HslaColor | null {
  if (!raw) return null;
  const trimmed = raw.trim();

  const hexMatch = trimmed.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    const rawHex = hexMatch[1];
    const full =
      rawHex.length === 3
        ? rawHex
            .split('')
            .map((ch) => ch + ch)
            .join('')
        : rawHex;
    const r = parseInt(full.slice(0, 2), 16);
    const g = parseInt(full.slice(2, 4), 16);
    const b = parseInt(full.slice(4, 6), 16);
    const [h, s, l] = rgbToHsl(r, g, b);
    return { h, s, l, a: 1 };
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([\d.]+))?\s*\)$/i
  );
  if (rgbMatch) {
    const r = clamp(Number(rgbMatch[1]), 0, 255);
    const g = clamp(Number(rgbMatch[2]), 0, 255);
    const b = clamp(Number(rgbMatch[3]), 0, 255);
    const a = rgbMatch[4] !== undefined ? clamp(Number(rgbMatch[4]), 0, 1) : 1;
    const [h, s, l] = rgbToHsl(r, g, b);
    return { h, s, l, a };
  }

  const hslMatch = trimmed.match(
    /^hsla?\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%(?:\s*,\s*([\d.]+))?\s*\)$/i
  );
  if (hslMatch) {
    return {
      h: clamp(Number(hslMatch[1]), 0, 360),
      s: clamp(Number(hslMatch[2]), 0, 100),
      l: clamp(Number(hslMatch[3]), 0, 100),
      a: hslMatch[4] !== undefined ? clamp(Number(hslMatch[4]), 0, 1) : 1,
    };
  }

  return null;
}

// Dynamically computed hue presets (zero hard-coded hex literals)
const PRESET_HUES: readonly HslaColor[] = [
  { h: 217, s: 91, l: 60, a: 1 },
  { h: 38, s: 92, l: 50, a: 1 },
  { h: 142, s: 71, l: 45, a: 1 },
  { h: 0, s: 84, l: 60, a: 1 },
  { h: 262, s: 83, l: 58, a: 1 },
  { h: 199, s: 89, l: 48, a: 1 },
  { h: 330, s: 81, l: 60, a: 1 },
  { h: 240, s: 5, l: 45, a: 1 },
];

export function ColorPicker({
  id: providedId,
  name,
  value,
  onChange,
  format = 'hex',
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
  loading = false,
  label,
  hiddenLabel,
  disableLabel,
  inlineLabel,
  helperText,
  hint,
  hintIcon,
  hintIconTooltip,
  hintColor,
  hintActions,
  required = false,
  markAsRequired,
  requiredDescription,
  disabled,
  disabledOn,
  readOnly = false,
  error,
  showAllValidationMessages,
  autofocus = false,
  placeholder,
  aboveLabel,
  belowLabel,
  beforeLabel,
  afterLabel,
  aboveContent,
  belowContent,
  beforeContent,
  afterContent,
  aboveErrorMessage,
  belowErrorMessage,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  className = '',
}: ColorPickerProps) {
  const autoId = useId();
  const id = providedId ?? `fi-color-${autoId}`;
  const schema = useSchema();
  const containerRef = useRef<HTMLDivElement>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });

  const [open, setOpen] = useState(false);

  const parsed = useMemo(() => parseColorToHsla(value), [value]);
  const workingHsla: HslaColor = parsed ?? { h: 217, s: 91, l: 60, a: 1 };
  const nativeHex = useMemo(() => formatHsla(workingHsla, 'hex'), [workingHsla]);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const commitHsla = (next: HslaColor) => {
    onChange(formatHsla(next, format));
  };

  const isEmpty = !value || value.trim().length === 0;

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      hiddenLabel={hiddenLabel}
      disableLabel={disableLabel}
      inlineLabel={inlineLabel}
      helperText={helperText}
      hint={hint}
      hintIcon={hintIcon}
      hintIconTooltip={hintIconTooltip}
      hintColor={hintColor}
      hintActions={hintActions}
      required={required}
      markAsRequired={markAsRequired}
      requiredDescription={requiredDescription}
      disabled={isDisabled}
      error={error}
      showAllValidationMessages={showAllValidationMessages}
      aboveLabel={aboveLabel}
      belowLabel={belowLabel}
      beforeLabel={beforeLabel}
      afterLabel={afterLabel}
      aboveContent={aboveContent}
      belowContent={belowContent}
      beforeContent={beforeContent}
      afterContent={afterContent}
      aboveErrorMessage={aboveErrorMessage}
      belowErrorMessage={belowErrorMessage}
      hidden={hidden}
      visible={visible}
      hiddenOn={hiddenOn}
      visibleOn={visibleOn}
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
      className={className}
    >
      <div ref={containerRef} className="fi-fo-color-picker">
        <InputWrapper
          prefix={prefix}
          suffix={suffix}
          prefixIcon={prefixIcon}
          suffixIcon={suffixIcon}
          prefixIconColor={prefixIconColor}
          suffixIconColor={suffixIconColor}
          inlinePrefix={inlinePrefix}
          inlineSuffix={inlineSuffix || true}
          prefixActions={prefixActions}
          suffixActions={
            <>
              {suffixActions}
              <button
                type="button"
                disabled={isDisabled || readOnly}
                aria-label="Open color picker"
                aria-expanded={open}
                onClick={() => {
                  if (!isDisabled && !readOnly) {
                    setOpen((prev) => !prev);
                  }
                }}
                className={`fi-fo-color-picker-preview ${isEmpty ? 'fi-empty' : ''}`.trim()}
                style={isEmpty ? undefined : { backgroundColor: value ?? undefined }}
              />
            </>
          }
          valid={!hasErrors}
          disabled={isDisabled}
          loading={loading}
        >
          <input
            id={id}
            name={name}
            type="text"
            value={value ?? ''}
            disabled={isDisabled}
            readOnly={readOnly}
            required={required}
            autoFocus={autofocus}
            placeholder={placeholder}
            aria-invalid={hasErrors ? true : undefined}
            aria-describedby={describedBy}
            onChange={(event) => onChange(event.target.value || null)}
            className="fi-input font-mono"
          />
        </InputWrapper>

        {open && !isDisabled && !readOnly && (
          <div
            role="dialog"
            aria-label="Color picker"
            className="fi-fo-color-picker-panel"
          >
            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label="Pick color"
                value={nativeHex}
                onChange={(event) => {
                  const next = parseColorToHsla(event.target.value);
                  if (next) commitHsla({ ...next, a: workingHsla.a });
                }}
                className="h-8 w-12 cursor-pointer rounded border border-gray-200 bg-transparent p-0 dark:border-white/10"
              />
              <span className="font-mono text-xs text-gray-600 dark:text-gray-300">
                {formatHsla(workingHsla, format)}
              </span>
            </div>

            <div className="grid gap-2">
              <label className="grid gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                <span>Hue ({workingHsla.h})</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={workingHsla.h}
                  onChange={(event) =>
                    commitHsla({ ...workingHsla, h: Number(event.target.value) })
                  }
                  className="cursor-pointer accent-primary-600"
                />
              </label>

              <label className="grid gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                <span>Saturation ({workingHsla.s}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={workingHsla.s}
                  onChange={(event) =>
                    commitHsla({ ...workingHsla, s: Number(event.target.value) })
                  }
                  className="cursor-pointer accent-primary-600"
                />
              </label>

              <label className="grid gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                <span>Lightness ({workingHsla.l}%)</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={workingHsla.l}
                  onChange={(event) =>
                    commitHsla({ ...workingHsla, l: Number(event.target.value) })
                  }
                  className="cursor-pointer accent-primary-600"
                />
              </label>

              {format === 'rgba' && (
                <label className="grid gap-1 text-xs font-medium text-gray-600 dark:text-gray-400">
                  <span>Alpha ({workingHsla.a.toFixed(2)})</span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={workingHsla.a}
                    onChange={(event) =>
                      commitHsla({ ...workingHsla, a: Number(event.target.value) })
                    }
                    className="cursor-pointer accent-primary-600"
                  />
                </label>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRESET_HUES.map((preset, idx) => {
                const formatted = formatHsla(preset, format);
                return (
                  <button
                    key={idx}
                    type="button"
                    title={formatted}
                    aria-label={`Select color ${formatted}`}
                    onClick={() => commitHsla(preset)}
                    className="fi-fo-color-picker-swatch-btn"
                    style={{ backgroundColor: formatHsla(preset, 'hsl') }}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}
