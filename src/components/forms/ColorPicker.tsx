/**
 * ColorPicker — FORM-022-001
 *
 * Pinned source (read as plain text):
 * - packages/forms/src/Components/ColorPicker.php — embedded HTML: text input
 *   (role="combobox", aria-haspopup="dialog", aria-controls="{id}-panel")
 *   followed by preview dot div (aria-hidden, size-5 rounded-full me-3
 *   my-auto shrink-0 select-none, fi-empty ring when no state, background =
 *   state), then panel div (role="dialog", x-float bottom-start offset 8
 *   flip/shift) containing ONLY a vanilla-colorful element whose tag is
 *   chosen by format: hex / rgb-string / rgba-string / hsl-string
 *   "-color-picker". Format is fixed server-side (hex() rgb() rgba() hsl());
 *   there is no in-panel format switcher, no preset swatches, and no
 *   in-panel text inputs in production.
 * - packages/forms/resources/js/components/color-picker.js — imports
 *   vanilla-colorful/{hex,hsl-string,rgb-string,rgba-string}-color-picker.js
 *   (vanilla-colorful ^0.7.2 in the pinned root package.json). Input focus
 *   opens the panel, Enter toggles it, preview click toggles it, Escape
 *   closes and restores focus to the input, focus-out closes it. Typing
 *   updates state (swatch) immediately; the picker syncs after a 200ms
 *   debounce when the value is a valid CSS color.
 * - packages/forms/resources/css/components/color-picker.css — content flex;
 *   preview as above (empty: ring-1 ring-inset gray-200/dark white/10);
 *   panel absolute z-20 hidden rounded-lg shadow-lg (no bg/padding/ring:
 *   the picker element itself is the panel surface).
 *
 * Panel anatomy therefore replicates vanilla-colorful's default picker:
 * 200x200px column, saturation/value area (flex-grow, rounded top) over a
 * 24px hue slider, plus a 24px alpha slider only for rgba; 28px circular
 * pointers with 2px white border and shadow. Implemented in React (the
 * package is not a dependency of this app) with pointer drag + keyboard
 * sliders (role="slider", arrows/Home/End).
 *
 * Tokens only: theme colors come from Tailwind token classes; gradient and
 * pointer-fill colors below are runtime color data, not theme values.
 */

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import { FloatingPortal, isInsideFloatingPortal } from '../primitives/FloatingPortal';
import { InputWrapper } from '../primitives/InputWrapper';
import { resolveDisabled, useSchema, useSchemaField } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, useFieldErrors, type BaseFieldProps } from './types';

export type ColorPickerFormat = 'hex' | 'rgb' | 'rgba' | 'hsl';

export interface ColorPickerProps extends BaseFieldProps {
  /** Controlled color string in the chosen format or null */
  value?: string | null;
  /** Change callback emitting formatted color string or null */
  onChange?: (value: string | null) => void;
  /** Initial value when uncontrolled / schema-bound by name */
  defaultValue?: string | null;
  /** Output color format, fixed like Filament's hex()/rgb()/rgba()/hsl() (default 'hex') */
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

/** vanilla-colorful's internal model. */
interface HsvaColor {
  h: number; // 0-360
  s: number; // 0-100
  v: number; // 0-100
  a: number; // 0-1
}

const DEFAULT_HSVA: HsvaColor = { h: 0, s: 0, v: 0, a: 1 };

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function hsvaToRgb({ h, s, v }: HsvaColor): [number, number, number] {
  const sn = s / 100;
  const vn = v / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vn - c;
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

function rgbToHsva(r: number, g: number, b: number, a: number): HsvaColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  return {
    h: Math.round(h),
    s: max === 0 ? 0 : Math.round((d / max) * 100),
    v: Math.round(max * 100),
    a,
  };
}

function formatHsva(hsva: HsvaColor, format: ColorPickerFormat): string {
  const [r, g, b] = hsvaToRgb(hsva);
  switch (format) {
    case 'rgb':
      return `rgb(${r}, ${g}, ${b})`;
    case 'rgba':
      return `rgba(${r}, ${g}, ${b}, ${Number(hsva.a.toFixed(2))})`;
    case 'hsl': {
      // HSV -> HSL conversion (vanilla-colorful hsl-string output).
      const l = (hsva.v / 100) * (1 - hsva.s / 200);
      const s =
        l === 0 || l === 1
          ? 0
          : ((hsva.v / 100 - l) / Math.min(l, 1 - l)) * 100;
      return `hsl(${Math.round(hsva.h)}, ${Math.round(s)}%, ${Math.round(l * 100)}%)`;
    }
    case 'hex':
    default: {
      const toByte = (n: number) =>
        clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
      return `#${toByte(r)}${toByte(g)}${toByte(b)}`;
    }
  }
}

function parseColorToHsva(raw: string | null | undefined): HsvaColor | null {
  if (!raw) return null;
  const trimmed = raw.trim();

  const hexMatch = trimmed.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hexMatch) {
    let hex = hexMatch[1];
    if (hex.length <= 4) {
      hex = hex
        .split('')
        .map((ch) => ch + ch)
        .join('');
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1;
    return rgbToHsva(r, g, b, a);
  }

  const rgbMatch = trimmed.match(
    /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([\d.]+))?\s*\)$/i
  );
  if (rgbMatch) {
    return rgbToHsva(
      clamp(Number(rgbMatch[1]), 0, 255),
      clamp(Number(rgbMatch[2]), 0, 255),
      clamp(Number(rgbMatch[3]), 0, 255),
      rgbMatch[4] !== undefined ? clamp(Number(rgbMatch[4]), 0, 1) : 1
    );
  }

  const hslMatch = trimmed.match(
    /^hsla?\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%(?:\s*,\s*([\d.]+))?\s*\)$/i
  );
  if (hslMatch) {
    const h = clamp(Number(hslMatch[1]), 0, 360);
    const s = clamp(Number(hslMatch[2]), 0, 100) / 100;
    const l = clamp(Number(hslMatch[3]), 0, 100) / 100;
    const v = l + s * Math.min(l, 1 - l);
    return {
      h,
      s: v === 0 ? 0 : Math.round((2 * (1 - l / v)) * 100),
      v: Math.round(v * 100),
      a: hslMatch[4] !== undefined ? clamp(Number(hslMatch[4]), 0, 1) : 1,
    };
  }

  return null;
}

export function ColorPicker({
  id: providedId,
  name,
  value: valueProp,
  onChange: onChangeProp,
  defaultValue,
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
  const [boundValue, onChange] = useSchemaField<string | null>(
    name,
    valueProp,
    onChangeProp,
    defaultValue
  );
  const value: string | null = boundValue ?? null;
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });
  const isInteractive = !isDisabled && !readOnly;

  const [open, setOpen] = useState(false);
  // Internal HSVA is retained across emissions so hue survives s/v hitting
  // 0 and typing partial values does not make the picker jump.
  const [hsva, setHsva] = useState<HsvaColor>(
    () => parseColorToHsva(value) ?? DEFAULT_HSVA
  );
  const lastEmittedRef = useRef<string | null>(null);
  const hsvaRef = useRef(hsva);
  hsvaRef.current = hsva;

  // Sync from the controlled value when it changes externally (typing a
  // valid color, parent reset). Emissions from the panel itself are skipped
  // so dragging never fights the round-trip.
  useEffect(() => {
    if (value === lastEmittedRef.current) return;
    const parsed = parseColorToHsva(value);
    if (parsed) {
      setHsva((prev) =>
        format === 'rgba' ? parsed : { ...parsed, a: prev.a }
      );
    }
  }, [value, format]);

  useEffect(() => {
    if (autofocus && isInteractive) {
      inputRef.current?.focus();
    }
    // Only on mount, like Filament's isAutofocused panel toggle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        !isInsideFloatingPortal(event.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open ]);

  const errors = useFieldErrors(name, error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  const commitHsva = (next: HsvaColor) => {
    setHsva(next);
    const formatted = formatHsva(next, format);
    lastEmittedRef.current = formatted;
    onChange(formatted);
  };

  const isEmpty = !value || value.trim().length === 0;
  const parsedValue = parseColorToHsva(value);

  const closeAndRestoreFocus = () => {
    setOpen(false);
    if (document.activeElement !== inputRef.current) {
      inputRef.current?.focus();
    }
  };

  /** Pointer drag on saturation / hue / alpha, vanilla-colorful style. */
  const handleDrag = (
    event: PointerEvent<HTMLDivElement>,
    apply: (xRatio: number, yRatio: number) => void
  ) => {
    if (!isInteractive) return;
    event.preventDefault();
    const el = event.currentTarget;
    el.setPointerCapture(event.pointerId);
    const update = (clientX: number, clientY: number) => {
      const rect = el.getBoundingClientRect();
      apply(
        clamp((clientX - rect.left) / rect.width, 0, 1),
        clamp((clientY - rect.top) / rect.height, 0, 1)
      );
    };
    update(event.clientX, event.clientY);
    const onMove = (moveEvent: globalThis.PointerEvent) => {
      update(moveEvent.clientX, moveEvent.clientY);
    };
    const onUp = () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
  };

  const sliderKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    apply: (delta: number, axis: 'x' | 'y') => void,
    home: () => void,
    end: () => void
  ) => {
    const step = event.shiftKey ? 10 : 1;
    switch (event.key) {
      case 'ArrowLeft':
        apply(-step, 'x');
        break;
      case 'ArrowRight':
        apply(step, 'x');
        break;
      case 'ArrowUp':
        apply(step, 'y');
        break;
      case 'ArrowDown':
        apply(-step, 'y');
        break;
      case 'Home':
        home();
        break;
      case 'End':
        end();
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  // Runtime color data for gradients / pointer fills (not theme tokens).
  const hueColor = `hsl(${Math.round(hsva.h)}, 100%, 50%)`;
  const currentColor = formatHsva(hsva, 'rgba');
  const opaqueColor = formatHsva({ ...hsva, a: 1 }, 'rgba');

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
      <div
        ref={containerRef}
        className="fi-fo-color-picker"
        onKeyDown={(event) => {
          if (open && event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            closeAndRestoreFocus();
          }
        }}
        onBlur={(event) => {
          if (
            open &&
            !event.currentTarget.contains(event.relatedTarget as Node | null) &&
            !isInsideFloatingPortal(event.relatedTarget)
          ) {
            setOpen(false);
          }
        }}
      >
        <InputWrapper
          prefix={prefix}
          suffix={suffix}
          prefixIcon={prefixIcon}
          suffixIcon={suffixIcon}
          prefixIconColor={prefixIconColor}
          suffixIconColor={suffixIconColor}
          inlinePrefix={inlinePrefix}
          inlineSuffix={inlineSuffix}
          prefixActions={prefixActions}
          suffixActions={suffixActions}
          valid={!hasErrors}
          disabled={isDisabled}
          loading={loading}
        >
          {/* Source DOM order: text input first, preview dot after it. */}
          <div className="fi-fo-color-picker-content">
            <input
              ref={inputRef}
              id={id}
              name={name}
              type="text"
              role="combobox"
              aria-haspopup="dialog"
              aria-controls={`${id}-panel`}
              aria-expanded={open}
              autoComplete="off"
              value={value ?? ''}
              disabled={isDisabled}
              readOnly={readOnly}
              required={required}
              placeholder={placeholder}
              aria-invalid={hasErrors ? true : undefined}
              aria-describedby={describedBy}
              onFocus={() => {
                if (isInteractive) setOpen(true);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && isInteractive) {
                  event.preventDefault();
                  event.stopPropagation();
                  setOpen((prev) => !prev);
                }
              }}
              onChange={(event) => {
                lastEmittedRef.current = null;
                onChange(event.target.value || null);
              }}
              className="fi-input fi-fo-color-picker-input"
            />
            <div
              aria-hidden="true"
              className={`fi-fo-color-picker-preview ${isEmpty ? 'fi-empty' : ''}`.trim()}
              style={
                parsedValue
                  ? { backgroundColor: value ?? undefined }
                  : undefined
              }
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (isInteractive) setOpen((prev) => !prev);
              }}
            />
          </div>
        </InputWrapper>

        {open && isInteractive && (
          <FloatingPortal anchorRef={containerRef} offset={8} className="fi-fo-color-picker">
          <div
            id={`${id}-panel`}
            role="dialog"
            aria-label="Color picker"
            className="fi-fo-color-picker-panel"
          >
            <div className="fi-fo-color-picker-picker">
              <div
                role="slider"
                tabIndex={0}
                aria-label="Saturation and brightness"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(hsva.s)}
                aria-valuetext={`Saturation ${Math.round(hsva.s)}%, brightness ${Math.round(hsva.v)}%`}
                className="fi-fo-color-picker-saturation"
                style={{
                  backgroundColor: hueColor,
                  backgroundImage:
                    'linear-gradient(to top, rgb(0, 0, 0), transparent), linear-gradient(to right, rgb(255, 255, 255), transparent)',
                }}
                onPointerDown={(event) =>
                  handleDrag(event, (x, y) =>
                    commitHsva({
                      ...hsvaRef.current,
                      s: Math.round(x * 100),
                      v: Math.round((1 - y) * 100),
                    })
                  )
                }
                onKeyDown={(event) =>
                  sliderKeyDown(
                    event,
                    (delta, axis) =>
                      commitHsva({
                        ...hsva,
                        s:
                          axis === 'x'
                            ? clamp(Math.round(hsva.s) + delta, 0, 100)
                            : hsva.s,
                        v:
                          axis === 'y'
                            ? clamp(Math.round(hsva.v) + delta, 0, 100)
                            : hsva.v,
                      }),
                    () => commitHsva({ ...hsva, s: 0 }),
                    () => commitHsva({ ...hsva, s: 100 })
                  )
                }
              >
                <div
                  className="fi-fo-color-picker-pointer"
                  style={{
                    left: `${hsva.s}%`,
                    top: `${100 - hsva.v}%`,
                    backgroundColor: currentColor,
                  }}
                />
              </div>

              <div
                role="slider"
                tabIndex={0}
                aria-label="Hue"
                aria-valuemin={0}
                aria-valuemax={360}
                aria-valuenow={Math.round(hsva.h)}
                className={`fi-fo-color-picker-hue ${format === 'rgba' ? '' : 'fi-last'}`.trim()}
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgb(255, 0, 0) 0%, rgb(255, 255, 0) 17%, rgb(0, 255, 0) 33%, rgb(0, 255, 255) 50%, rgb(0, 0, 255) 67%, rgb(255, 0, 255) 83%, rgb(255, 0, 0) 100%)',
                }}
                onPointerDown={(event) =>
                  handleDrag(event, (x) =>
                    commitHsva({
                      ...hsvaRef.current,
                      h: Math.round(x * 360),
                    })
                  )
                }
                onKeyDown={(event) =>
                  sliderKeyDown(
                    event,
                    (delta) =>
                      commitHsva({
                        ...hsva,
                        h: clamp(Math.round(hsva.h) + delta, 0, 360),
                      }),
                    () => commitHsva({ ...hsva, h: 0 }),
                    () => commitHsva({ ...hsva, h: 360 })
                  )
                }
              >
                <div
                  className="fi-fo-color-picker-pointer"
                  style={{
                    left: `${(hsva.h / 360) * 100}%`,
                    top: '50%',
                    backgroundColor: hueColor,
                  }}
                />
              </div>

              {format === 'rgba' && (
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Alpha"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(hsva.a * 100)}
                  className="fi-fo-color-picker-alpha fi-last"
                  style={{
                    // Alpha gradient over vanilla-colorful's checkerboard.
                    backgroundImage: `linear-gradient(to right, transparent, ${opaqueColor}), repeating-conic-gradient(rgb(204, 204, 204) 0% 25%, rgb(255, 255, 255) 0% 50%)`,
                    backgroundSize: '100% 100%, 12px 12px',
                  }}
                  onPointerDown={(event) =>
                    handleDrag(event, (x) =>
                      commitHsva({
                        ...hsvaRef.current,
                        a: Math.round(x * 100) / 100,
                      })
                    )
                  }
                  onKeyDown={(event) =>
                    sliderKeyDown(
                      event,
                      (delta) =>
                        commitHsva({
                          ...hsva,
                          a: clamp(
                            Math.round(hsva.a * 100 + delta) / 100,
                            0,
                            1
                          ),
                        }),
                      () => commitHsva({ ...hsva, a: 0 }),
                      () => commitHsva({ ...hsva, a: 1 })
                    )
                  }
                >
                  <div
                    className="fi-fo-color-picker-pointer"
                    style={{
                      left: `${hsva.a * 100}%`,
                      top: '50%',
                      backgroundColor: currentColor,
                    }}
                  />
                </div>
              )}
            </div>
          </div>
          </FloatingPortal>
        )}
      </div>
    </FieldWrapper>
  );
}
