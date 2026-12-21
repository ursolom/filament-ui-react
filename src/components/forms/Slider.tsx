/**
 * Slider — FORM-023-001
 *
 * Pinned source:
 * - packages/forms/src/Components/Slider.php
 * - packages/forms/resources/css/components/slider.css
 * - packages/forms/resources/js/components/slider.js
 *
 * Filament bundles noUiSlider (package.json: "nouislider": "^15.8.1") and
 * creates it directly on the field element; this component does the same
 * with the exact pinned version (15.8.1) instead of hand-drawing a track.
 * That is what gives the production geometry and cursors:
 * - Horizontal target 18px tall, handle 34x28px; vertical target 18px wide,
 *   handle 28x34px (noUiSlider CSS), restyled by Filament to rounded-lg,
 *   border gray-950/10 (dark white/20), bg-white (dark gray-700), no shadow,
 *   grip stripes bg-gray-400, focus outline-2 primary-600 (dark primary-500).
 * - Connect bg-primary-500 (dark primary-600); connects bg-gray-950/5
 *   (dark white/5) rounded-lg; whole field rounded-lg shadow-sm
 *   ring-1 ring-gray-950/10 (dark white/20), bg-transparent, border-0.
 * - Tooltip: rounded-md border-0 bg-white (dark gray-800) text-gray-950
 *   (dark white) shadow-sm ring-1 ring-gray-950/10 (dark white/20);
 *   noUiSlider positions it bottom:120% (horizontal) / right:120%,
 *   top:50% translateY(-50%) (vertical) — i.e. to the left of a vertical
 *   handle, which is why Filament adds ms-10 to a vertical slider with
 *   tooltips, mt-4 h-40 for vertical, mt-10 for horizontal tooltips and
 *   mb-8 for horizontal pips (slider.css).
 * - Cursors are noUiSlider's: handle cursor-default, draggable connect
 *   ew-resize (ns-resize when vertical), disabled not-allowed. The previous
 *   hand-rolled version used a 16px square handle and cursor-pointer.
 * - State is written on noUiSlider 'change' (release / tap / keyboard),
 *   exactly like slider.js; external value changes are pushed via set().
 * - Pips default to Filament's pips() defaults: mode 'range', density 10.
 *
 * Tokens only (forms.css overrides); upstream noUiSlider CSS is imported
 * before forms.css in index.css, mirroring Filament's cascade.
 */

import './nouislider-upstream.css';
import { useEffect, useId, useRef } from 'react';
import noUiSlider, {
  PipsMode,
  type API as NoUiSliderApi,
  type Options as NoUiSliderOptions,
} from 'nouislider';
import { resolveDisabled, useSchema } from '../schemas/schema';
import { FieldWrapper } from './FieldWrapper';
import { buildDescribedBy, resolveErrorList, type BaseFieldProps } from './types';

export interface SliderPipsConfig {
  /** Number of pip ticks including start & end (maps to noUiSlider 'count' mode) */
  count?: number;
  /** Explicit tick values (maps to noUiSlider 'values' mode) */
  values?: readonly number[];
  /** Custom label formatter */
  format?: (value: number) => string;
  /** noUiSlider pips mode (Filament PipsMode); defaults to 'range' like pips() */
  mode?: 'range' | 'steps' | 'positions' | 'count' | 'values';
  /** Pip density (Filament pips() default 10) */
  density?: number;
  /** Snap pip values to steps */
  stepped?: boolean;
}

export interface SliderProps extends Omit<BaseFieldProps, 'placeholder'> {
  /** Controlled single value or multi-handle array */
  value: number | number[];
  /** Change callback matching single or multi-handle shape */
  onChange: (value: number | number[]) => void;
  /** Minimum value */
  min: number;
  /** Maximum value */
  max: number;
  /** Step increment */
  step?: number;
  /** Decimal places for formatting tooltips/pips */
  decimalPlaces?: number;
  /** Vertical orientation */
  vertical?: boolean;
  /** Orientation alias for `vertical` (additive) */
  orientation?: 'horizontal' | 'vertical';
  /** Render scale pips */
  pips?: boolean | SliderPipsConfig;
  /** Render value tooltips, or a formatter for them */
  tooltips?: boolean | ((value: number) => string);
  /** Highlight track fill: true/false, or per-segment like Filament fillTrack([...]) */
  fillTrack?: boolean | boolean[];
  /** Optional minimum difference between adjacent handles (noUiSlider margin) */
  minDifference?: number;
  /** Optional maximum difference between adjacent handles (noUiSlider limit) */
  maxDifference?: number;
  /** noUiSlider behaviour string, e.g. 'tap-drag' (Filament Behavior enum) */
  behavior?: string;
  /** Right-to-left direction */
  rtl?: boolean;
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

export function Slider({
  id: providedId,
  name,
  value,
  onChange,
  min,
  max,
  step,
  decimalPlaces,
  vertical = false,
  orientation,
  pips = false,
  tooltips = false,
  fillTrack = true,
  minDifference,
  maxDifference,
  behavior,
  rtl,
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
}: SliderProps) {
  const autoId = useId();
  const id = providedId ?? `fi-slider-${autoId}`;
  const schema = useSchema();
  const sliderRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<NoUiSliderApi | null>(null);

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: schema.disabled,
    utilities: schema.utilities,
  });
  const isVertical = orientation ? orientation === 'vertical' : vertical;
  const isMulti = Array.isArray(value);
  const handles = (isMulti ? value : [value]).map((v) => clamp(v, min, max));

  const errors = resolveErrorList(error);
  const hasErrors = errors.length > 0;
  const helperId = helperText ? `${id}-helper` : undefined;
  const errorId = hasErrors ? `${id}-error` : undefined;
  const requiredId =
    (required || markAsRequired) && !isDisabled && requiredDescription
      ? `${id}-required`
      : undefined;
  const describedBy = buildDescribedBy({ helperId, errorId, requiredId });

  // Latest props for callbacks registered once per slider instance.
  const latestRef = useRef({ onChange, isMulti, value });
  latestRef.current = { onChange, isMulti, value };

  const pipsKey = JSON.stringify(
    typeof pips === 'object'
      ? { ...pips, format: pips.format ? 'fn' : undefined }
      : pips
  );
  const fillKey = JSON.stringify(fillTrack);
  const handleCount = handles.length;

  // Create / recreate the noUiSlider instance when structural options change,
  // mirroring slider.js init()/destroy().
  useEffect(() => {
    const el = sliderRef.current;
    if (!el) return;

    const formatValue = (val: number): string | number => {
      if (typeof tooltips === 'function') return tooltips(val);
      if (typeof pips === 'object' && pips.format) return pips.format(val);
      return decimalPlaces != null ? Number(val.toFixed(decimalPlaces)) : val;
    };

    const pipsOptions: NoUiSliderOptions['pips'] = (() => {
      if (!pips) return undefined;
      const config: SliderPipsConfig = typeof pips === 'object' ? pips : {};
      const mode =
        config.mode ??
        (config.values?.length ? 'values' : config.count ? 'count' : 'range');
      const base = {
        density: config.density ?? 10,
        stepped: config.stepped,
        format: { to: formatValue, from: (v: string) => Number(v) },
      };
      switch (mode) {
        case 'values':
          return { ...base, mode: PipsMode.Values, values: [...(config.values ?? [])] };
        case 'positions':
          return { ...base, mode: PipsMode.Positions, values: [...(config.values ?? [])] };
        case 'count':
          return { ...base, mode: PipsMode.Count, values: config.count ?? 5 };
        case 'steps':
          return { ...base, mode: PipsMode.Steps };
        default:
          return { ...base, mode: PipsMode.Range };
      }
    })();

    const isRtl =
      rtl ??
      (el.closest('[dir="rtl"]') !== null || document.documentElement.dir === 'rtl');

    const api = noUiSlider.create(el, {
      behaviour: behavior,
      direction: isRtl ? 'rtl' : 'ltr',
      connect: fillTrack,
      format: {
        from: (v: string) => Number(v),
        to: (v: number) =>
          decimalPlaces != null ? Number(v.toFixed(decimalPlaces)) : v,
      },
      limit: maxDifference,
      margin: minDifference,
      orientation: isVertical ? 'vertical' : 'horizontal',
      pips: pipsOptions,
      range: { min, max },
      start: handles,
      step,
      tooltips: tooltips
        ? { to: formatValue, from: (v: string) => Number(v) }
        : false,
    });
    apiRef.current = api;

    // noUiSlider handles are focusable role="slider" elements without an
    // accessible name; Filament points them at the field label (slider.js).
    el.querySelectorAll('.noUi-handle').forEach((handle) => {
      handle.setAttribute('aria-labelledby', `${id}-label`);
      if (describedBy) handle.setAttribute('aria-describedby', describedBy);
      if (hasErrors) handle.setAttribute('aria-invalid', 'true');
    });
    if (autofocus) {
      el.querySelector<HTMLElement>('.noUi-handle')?.focus();
    }

    // Filament writes state on 'change', not on every drag frame.
    api.on('change', (values) => {
      const numeric = values.map((v) => Number(v));
      const { onChange: emit, isMulti: multi } = latestRef.current;
      emit(multi ? numeric : numeric[0]);
    });

    return () => {
      api.destroy();
      apiRef.current = null;
    };
    // handles/value are synced separately below; recreating on every value
    // change would break dragging.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    id,
    min,
    max,
    step,
    decimalPlaces,
    isVertical,
    pipsKey,
    Boolean(tooltips),
    fillKey,
    minDifference,
    maxDifference,
    behavior,
    rtl,
    handleCount,
  ]);

  // Push external value changes into the slider (slider.js $watch('state')).
  const valueKey = handles.join(',');
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;
    const current = api.get(true);
    const currentList = (Array.isArray(current) ? current : [current]).map(Number);
    if (currentList.join(',') !== valueKey) {
      api.set(handles);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valueKey]);

  // Disabled / readonly state (slider.js calls slider.disable()).
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;
    if (isDisabled || readOnly) api.disable();
    else api.enable();
  }, [isDisabled, readOnly, id, isVertical, handleCount, pipsKey, fillKey, min, max, step]);

  return (
    <FieldWrapper
      id={id}
      name={name}
      label={label}
      labelTag="span"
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
        ref={sliderRef}
        id={id}
        className={[
          'fi-fo-slider',
          isVertical ? 'fi-fo-slider-vertical' : '',
          pips ? 'fi-fo-slider-has-pips' : '',
          tooltips ? 'fi-fo-slider-has-tooltips' : '',
          isDisabled ? 'fi-disabled' : '',
          hasErrors ? 'fi-invalid' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      />
    </FieldWrapper>
  );
}
