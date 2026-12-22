/**
 * Table column cell renderers — TABLE-COLUMN-001..018
 *
 * Spec: 03-components/table-columns/*.md
 * - 001 text · 002 badge (deprecated alias) · 003 boolean (deprecated alias)
 * - 004 checkbox · 005 color · 006 icon · 007 image · 008 select · 009 tags
 * - 010 text-input · 011 toggle · 012 view · 013 column-group
 * - 014 layout-grid · 015 layout-panel · 016 layout-split · 017 layout-stack
 *   · 018 layout-view
 *
 * Contract: ./types.ts (ColumnDef / ColumnContext / getPathValue). The table
 * engine owns cell padding (px-3 py-4, spec §5) and headers; this module
 * renders cell content only. Layout kinds render child columns recursively.
 *
 * VERIFIED — SOURCE CONFIRMED (spec §5): text item text-sm leading-6
 * gray-950/dark white; description/placeholder text-sm gray-500/dark gray-400;
 * badge wrap gap-x-1.5 gap-y-1; copyable/url hover:underline + 2px primary
 * focus ring + rounded-md; color swatch size-6 rounded-md ring-1
 * gray-950/10 (dark white/20), row gap-1.5; icon row gap-1.5, boolean
 * check/x with success/danger; image row gap-1.5, object-cover, circular
 * rounded-full, stacked overlap + ring, +N remainder badge rounded-full
 * bg-gray-100 dark:bg-gray-800 text-sm medium gray-500; select/text-input
 * wrapper w-full min-w-48; checkbox/toggle wrapper w-full; panel rounded-lg
 * bg-gray-50 dark:bg-white/5 p-4 ring-1 gray-950/5 (dark white/10); split
 * flex items-center gap-3 / stacked flex-col gap-2; stack flex-col
 * space-y-1|2|3.
 *
 * Cursor contract: copyable/url → pointer; disabled → default +
 * pointer-events-none; editable controls keep their native cursor.
 * Icons via primitives Icon (Heroicons) only. Tokens only — no hard-coded
 * hex; dynamic values (swatch color, image size/overlap, grid columns) go
 * through style because they are data, not theme values.
 */

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '../primitives/Badge';
import { Callout } from '../primitives/Callout';
import { getSemanticColorStyle, type FilamentColor } from '../primitives/colors';
import { Icon, type IconName } from '../primitives/Icon';
import { Input } from '../primitives/Input';
import { InputCheckbox } from '../primitives/InputCheckbox';
import { InputSelect } from '../primitives/InputSelect';
import { InputWrapper } from '../primitives/InputWrapper';
import { Toggle } from '../primitives/Toggle';
import {
  getPathValue,
  type Alignment,
  type ColumnContext,
  type ColumnDef,
  type ColumnKind,
} from './types';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

const LAYOUT_KINDS: readonly ColumnKind[] = [
  'layout-grid',
  'layout-panel',
  'layout-split',
  'layout-stack',
  'layout-view',
];

/** True for layout kinds (014–018). Column groups (013) are a header
 *  construct, not a layout; leafColumns() flattens both. */
export function isLayoutColumn<Row>(column: ColumnDef<Row>): boolean {
  return LAYOUT_KINDS.includes(column.kind ?? 'text');
}

/** Flatten column groups and layout columns to their leaf columns, for
 *  engine header/search/sort use (TABLE-COLUMN-013 §8: sorting and
 *  searching remain per child column). */
export function leafColumns<Row>(columns: ColumnDef<Row>[]): ColumnDef<Row>[] {
  const leaves: ColumnDef<Row>[] = [];
  for (const column of columns) {
    if ((column.kind === 'column-group' || isLayoutColumn(column)) && column.columns?.length) {
      leaves.push(...leafColumns(column.columns));
    } else {
      leaves.push(column);
    }
  }
  return leaves;
}

/** Header label: explicit label, else humanized last path segment
 *  (`author.first_name` → "First Name"). */
export function columnLabel<Row>(column: ColumnDef<Row>): string {
  if (column.label) return column.label;
  const last = column.name.split('.').pop() ?? column.name;
  return last
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function resolveValue<Row>(column: ColumnDef<Row>, ctx: ColumnContext<Row>): unknown {
  if (ctx.value !== undefined) return ctx.value;
  if (column.getState) return column.getState(ctx.record);
  return getPathValue(ctx.record, column.name);
}

function isDisabled<Row>(column: ColumnDef<Row>, ctx: ColumnContext<Row>): boolean {
  if (ctx.disabled) return true;
  return typeof column.disabled === 'function'
    ? column.disabled(ctx.record)
    : (column.disabled ?? false);
}

function commit<Row>(column: ColumnDef<Row>, ctx: ColumnContext<Row>, value: unknown): void {
  if (ctx.onUpdate) ctx.onUpdate(value);
  else column.onUpdate?.(ctx.record, value);
}

function isBlank(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  );
}

function toItems(value: unknown): unknown[] {
  if (isBlank(value)) return [];
  return Array.isArray(value) ? value : [value];
}

function resolveColor<Row>(
  color: ColumnDef<Row>['color'],
  value: unknown,
  record: Row,
): FilamentColor | undefined {
  return typeof color === 'function' ? color(value, record) : color;
}

function resolveIcon<Row>(
  icon: ColumnDef<Row>['icon'],
  value: unknown,
  record: Row,
): IconName | undefined {
  return typeof icon === 'function' ? icon(value, record) : icon;
}

const ALIGN_TEXT: Record<Alignment, string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
};
const ALIGN_JUSTIFY: Record<Alignment, string> = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
};

async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy path
  }
  try {
    if (typeof document === 'undefined') return false;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function Placeholder<Row>({ column }: { column: ColumnDef<Row> }) {
  // Spec §7: placeholder text-sm gray-400/500 instead of a blank cell.
  // TODO-VERIFY default placeholder glyph when none configured.
  return (
    <span className="fi-ta-placeholder text-sm leading-6 text-gray-400 dark:text-gray-500">
      {column.placeholder ?? '—'}
    </span>
  );
}

function Descriptions<Row>({
  column,
  ctx,
  position,
}: {
  column: ColumnDef<Row>;
  ctx: ColumnContext<Row>;
  position: 'above' | 'below';
}) {
  const node =
    position === 'above' ? column.descriptionAbove?.(ctx.record) : column.descriptionBelow?.(ctx.record);
  if (node === undefined || node === null || node === '') return null;
  return (
    <div className="fi-ta-text-description text-sm leading-6 text-gray-500 dark:text-gray-400">
      {node}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Formatting (TABLE-COLUMN-001, CanFormatState)                       */
/* ------------------------------------------------------------------ */

function formatSince(date: Date): string {
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });
  const abs = Math.abs(seconds);
  if (abs < 60) return rtf.format(seconds, 'second');
  if (abs < 3600) return rtf.format(Math.round(seconds / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(seconds / 3600), 'hour');
  if (abs < 2592000) return rtf.format(Math.round(seconds / 86400), 'day');
  if (abs < 31536000) return rtf.format(Math.round(seconds / 2592000), 'month');
  return rtf.format(Math.round(seconds / 31536000), 'year');
}

/** Format one scalar item per the column's formatting shortcuts.
 *  TODO-VERIFY exact original formats (date pattern, money locale/decimals,
 *  since phrasing) — spec §13 leaves CanFormatState values unverified here;
 *  Intl defaults are used rather than invented patterns. */
function formatItem<Row>(column: ColumnDef<Row>, item: unknown): string {
  if (item === null || item === undefined) return '';
  if (column.options && typeof item === 'string' && column.options[item] !== undefined) {
    return column.options[item];
  }
  let text: string;
  // Money/numeric state may arrive as a numeric string (form/persisted
  // data); coerce so e.g. budget "500000" still renders "$500,000.00".
  const numericItem =
    typeof item === 'number'
      ? item
      : typeof item === 'string' && item.trim() !== '' && Number.isFinite(Number(item))
        ? Number(item)
        : undefined;
  if (column.money && numericItem !== undefined) {
    // en-US so USD renders "$", not locale-dependent "US$".
    text = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: column.money.toUpperCase(),
    }).format(numericItem);
  } else if (column.numeric && numericItem !== undefined) {
    text = new Intl.NumberFormat('en-US').format(numericItem);
  } else if ((column.date || column.dateTime || column.since) && item instanceof Date) {
    // Official date() display: "Dec 22, 2026" (M j, Y); datetime
    // appends the time.
    const day = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(item);
    text = column.since
      ? formatSince(item)
      : column.dateTime
        ? `${day}, ${new Intl.DateTimeFormat('en-US', { timeStyle: 'short' }).format(item)}`
        : day;
  } else if (
    (column.date || column.dateTime || column.since) &&
    (typeof item === 'string' || typeof item === 'number')
  ) {
    // Date-only strings keep their calendar day (no timezone shift).
    const dateOnly =
      typeof item === 'string' && item.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnly && column.date && !column.dateTime && !column.since) {
      text = new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(
        new Date(Date.UTC(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))),
      );
    } else {
      const parsed = new Date(item);
      text = Number.isNaN(parsed.getTime()) ? String(item) : formatItem(column, parsed);
    }
  } else {
    text = String(item);
  }
  if (column.words && column.words > 0) {
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length > column.words) text = `${words.slice(0, column.words).join(' ')}…`;
  }
  if (column.limit && column.limit > 0 && text.length > column.limit) {
    text = `${text.slice(0, column.limit)}…`;
  }
  return text;
}

/* ------------------------------------------------------------------ */
/* Text / badge / tags (001 / 002 / 009)                               */
/* ------------------------------------------------------------------ */

function TextCell<Row>({
  column,
  ctx,
  badge,
}: {
  column: ColumnDef<Row>;
  ctx: ColumnContext<Row>;
  badge: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const value = resolveValue(column, ctx);
  const disabled = isDisabled(column, ctx);
  const items = toItems(value);
  const alignment = column.alignment ?? 'start';
  const url = !disabled ? column.url?.(ctx.record) : undefined;
  const copyable = Boolean(column.copyable) && !disabled;

  if (items.length === 0) {
    return (
      <div className={`fi-ta-text ${ALIGN_TEXT[alignment]}`}>
        <Descriptions column={column} ctx={ctx} position="above" />
        <Placeholder column={column} />
        <Descriptions column={column} ctx={ctx} position="below" />
      </div>
    );
  }

  const handleCopy = async (raw: unknown) => {
    // Spec §8: copyable copies raw state, not the formatted text.
    if (await copyText(String(raw ?? ''))) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const clampStyle: CSSProperties | undefined = column.lineClamp
    ? {
        display: '-webkit-box',
        WebkitBoxOrient: 'vertical',
        WebkitLineClamp: column.lineClamp,
        overflow: 'hidden',
      }
    : undefined;

  const renderItem = (item: unknown, index: number): ReactNode => {
    const color = resolveColor(column.color, item, ctx.record);
    const icon = resolveIcon(column.icon, item, ctx.record);
    const iconColor = resolveColor(column.iconColor, item, ctx.record) ?? color;
    const formatted = column.formatState
      ? column.formatState(item, ctx.record)
      : formatItem(column, item);

    if (badge) {
      // TODO-VERIFY badge default color when color() unset (gray assumed,
      // matching Filament badge() without a color mapping).
      const node = (
        <Badge color={color ?? 'gray'} size="sm" icon={icon}>
          {formatted}
        </Badge>
      );
      if (copyable) {
        return (
          <button
            key={index}
            type="button"
            title="Click to copy"
            onClick={() => void handleCopy(item)}
            className="cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:focus-visible:ring-primary-500"
          >
            {node}
          </button>
        );
      }
      if (url) {
        return (
          <a
            key={index}
            href={url}
            target={column.openUrlInNewTab ? '_blank' : undefined}
            rel={column.openUrlInNewTab ? 'noreferrer' : undefined}
            className="cursor-pointer rounded-md hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:focus-visible:ring-primary-500"
          >
            {node}
          </a>
        );
      }
      return <span key={index}>{node}</span>;
    }

    const textStyle =
      color && color !== 'gray' ? getSemanticColorStyle(color, 'text') : undefined;
    const iconStyle =
      iconColor && iconColor !== 'gray'
        ? getSemanticColorStyle(iconColor, 'text')
        : textStyle;
    const inner = (
      <>
        {icon && (
          <span
            className={`inline-flex shrink-0 ${iconStyle ? 'fi-color' : ''}`.trim()}
            style={iconStyle}
          >
            <Icon name={icon} size="sm" />
          </span>
        )}
        <span style={clampStyle}>{formatted}</span>
      </>
    );
    const itemClasses = [
      'fi-ta-text-item inline-flex items-center gap-x-1.5 text-sm leading-6',
      color === 'gray'
        ? 'text-gray-500 dark:text-gray-400'
        : textStyle
          ? 'fi-color'
          : 'text-gray-950 dark:text-white',
      column.numeric || column.money ? 'tabular-nums' : '',
      column.weight ? `font-${column.weight}` : '',
      // Single-line by default (Filament text columns are nowrap unless
      // wrap() is set): cells must not stack/wrap and inflate row height.
      column.wrap ? 'whitespace-normal break-words' : 'whitespace-nowrap',
      disabled ? 'cursor-default' : '',
    ]
      .filter(Boolean)
      .join(' ');

    if (url) {
      return (
        <a
          key={index}
          href={url}
          target={column.openUrlInNewTab ? '_blank' : undefined}
          rel={column.openUrlInNewTab ? 'noreferrer' : undefined}
          className={`${itemClasses} cursor-pointer rounded-md hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:focus-visible:ring-primary-500`}
          style={textStyle}
        >
          {inner}
        </a>
      );
    }
    if (copyable) {
      return (
        <button
          key={index}
          type="button"
          title="Click to copy"
          onClick={() => void handleCopy(item)}
          className={`${itemClasses} cursor-pointer rounded-md text-start hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:focus-visible:ring-primary-500`}
          style={textStyle}
        >
          {inner}
        </button>
      );
    }
    return (
      <span key={index} className={itemClasses} style={textStyle}>
        {inner}
      </span>
    );
  };

  return (
    <div
      className={`fi-ta-text ${ALIGN_TEXT[alignment]} ${disabled ? 'pointer-events-none opacity-50' : ''}`.trim()}
    >
      <Descriptions column={column} ctx={ctx} position="above" />
      {badge ? (
        <div className={`flex flex-wrap items-center gap-x-1.5 gap-y-1 ${ALIGN_JUSTIFY[alignment]}`}>
          {items.map(renderItem)}
        </div>
      ) : items.length > 1 ? (
        // List state: one item per line, gap-y-1 (spec §5). bulleted() /
        // listWithLineBreaks() / limitList() have no ColumnDef fields yet —
        // TODO-VERIFY contract extension before adding those variants.
        <div className="flex flex-col gap-y-1">{items.map(renderItem)}</div>
      ) : (
        renderItem(items[0], 0)
      )}
      {copied && (
        <span className="ms-1.5 inline-flex items-center rounded-md bg-success-50 px-1.5 py-0.5 text-xs font-medium text-success-700 ring-1 ring-inset ring-success-600/20 dark:bg-success-400/10 dark:text-success-400 dark:ring-success-400/30">
          Copied
        </span>
      )}
      <Descriptions column={column} ctx={ctx} position="below" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Checkbox / toggle (004 / 011) — inline editable                     */
/* ------------------------------------------------------------------ */

function CheckboxCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  const disabled = isDisabled(column, ctx);
  const alignment = column.alignment ?? 'start';
  return (
    <div className={`fi-ta-checkbox flex w-full ${ALIGN_JUSTIFY[alignment]}`}>
      <InputCheckbox
        checked={Boolean(resolveValue(column, ctx))}
        disabled={disabled}
        aria-label={columnLabel(column)}
        onChange={(event) => commit(column, ctx, event.target.checked)}
      />
    </div>
  );
}

function ToggleCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  const disabled = isDisabled(column, ctx);
  const alignment = column.alignment ?? 'start';
  return (
    <div className={`fi-ta-toggle flex w-full ${ALIGN_JUSTIFY[alignment]}`}>
      <Toggle
        checked={Boolean(resolveValue(column, ctx))}
        disabled={disabled}
        ariaLabel={columnLabel(column)}
        // onColor/offColor/onIcon/offIcon have no ColumnDef fields yet;
        // TODO-VERIFY contract extension (spec 011 §6).
        onChange={(checked) => commit(column, ctx, checked)}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Color (005)                                                         */
/* ------------------------------------------------------------------ */

function ColorCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  const disabled = isDisabled(column, ctx);
  const items = toItems(resolveValue(column, ctx)).filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0,
  );
  if (items.length === 0) return <Placeholder column={column} />;
  const copyable = Boolean(column.copyable) && !disabled;
  const alignment = column.alignment ?? 'start';
  return (
    <div
      className={`fi-ta-color flex gap-1.5 ${column.wrap ? 'flex-wrap' : ''} ${ALIGN_JUSTIFY[alignment]}`.trim()}
    >
      {items.map((colorValue, index) => {
        // backgroundColor is the record's own color data (spec §4 inline
        // style), not a theme value.
        const swatch = (
          <span
            className="fi-ta-color-item block size-6 rounded-md ring-1 ring-gray-950/10 dark:ring-white/20"
            style={{ backgroundColor: colorValue }}
          />
        );
        return copyable ? (
          <button
            key={index}
            type="button"
            title={colorValue}
            aria-label={`Copy ${colorValue}`}
            onClick={() => void copyText(colorValue)}
            className="cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:focus-visible:ring-primary-500"
          >
            {swatch}
          </button>
        ) : (
          <span key={index} title={colorValue} className={disabled ? 'cursor-default' : undefined}>
            {swatch}
          </span>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Icon / boolean (006 / 003)                                          */
/* ------------------------------------------------------------------ */

function IconCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  const value = resolveValue(column, ctx);
  const alignment = column.alignment ?? 'start';
  // No size field in ColumnDef; spec default is medium.
  // TODO-VERIFY contract extension for size(IconSize).
  const size = 'md' as const;

  if (column.boolean || column.kind === 'boolean') {
    if (value === null || value === undefined) return <Placeholder column={column} />;
    const truthy = Boolean(value);
    // TODO-VERIFY exact default glyphs (mirrors IconEntry INFO defaults:
    // o-check-circle/o-x-circle, success/danger — spec 006 §5 verifies
    // check/x + success/danger, not the circle variant).
    const icon = truthy ? (column.trueIcon ?? 'o-check-circle') : (column.falseIcon ?? 'o-x-circle');
    const color = truthy ? (column.trueColor ?? 'success') : (column.falseColor ?? 'danger');
    const style = getSemanticColorStyle(color, 'text');
    return (
      <div className={`fi-ta-icon flex ${ALIGN_JUSTIFY[alignment]}`}>
        <span className={style ? 'fi-color inline-flex' : 'inline-flex'} style={style}>
          <Icon name={icon} size={size} aria-label={truthy ? 'Yes' : 'No'} />
        </span>
      </div>
    );
  }

  const items = toItems(value);
  if (items.length === 0) return <Placeholder column={column} />;
  return (
    <div
      className={`fi-ta-icon flex gap-1.5 ${column.wrap ? 'flex-wrap' : ''} ${ALIGN_JUSTIFY[alignment]}`.trim()}
    >
      {items.map((item, index) => {
        // options() map: state → icon name (spec 006 §8).
        const icon =
          resolveIcon(column.icon, item, ctx.record) ??
          (typeof item === 'string' ? column.options?.[item] : undefined) ??
          (typeof item === 'string' ? item : undefined);
        if (!icon) return null;
        const color = resolveColor(column.color, item, ctx.record);
        const style =
          color && color !== 'gray' ? getSemanticColorStyle(color, 'text') : undefined;
        return (
          <span
            key={index}
            className={`${style ? 'fi-color' : 'text-gray-950 dark:text-white'} inline-flex`}
            style={style}
          >
            <Icon name={icon} size={size} />
          </span>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Image (007)                                                         */
/* ------------------------------------------------------------------ */

const RING_CLASSES: Record<number, string> = {
  0: 'ring-0',
  1: 'ring-1',
  2: 'ring-2',
  4: 'ring-4',
  8: 'ring-8',
};

/**
 * One table image with a broken-source fallback: seeded/demo paths may
 * not exist, and a broken <img> renders an alt-text box. On error (or
 * while alt would show) swap in a neutral photo tile at the same size.
 */
function TableImage({
  src,
  className,
  style,
}: {
  src: string;
  className: string;
  style?: CSSProperties;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        aria-hidden="true"
        className={`${className} fi-ta-image-fallback inline-flex shrink-0 items-center justify-center bg-gray-100 text-gray-400 dark:bg-white/5 dark:text-gray-500`}
        style={style}
      >
        <Icon name="o-photo" size="md" />
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      className={className}
      style={style}
      onError={() => setFailed(true)}
    />
  );
}

function ImageCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  const urls = toItems(resolveValue(column, ctx)).filter(
    (item): item is string => typeof item === 'string' && item.length > 0,
  );
  const all = urls.length > 0 ? urls : column.defaultImageUrl ? [column.defaultImageUrl] : [];
  if (all.length === 0) return <Placeholder column={column} />;

  const limit = column.limitImages && column.limitImages > 0 ? column.limitImages : undefined;
  const visible = limit ? all.slice(0, limit) : all;
  const remainder = limit ? all.length - visible.length : 0;
  const alignment = column.alignment ?? 'start';
  // TODO-VERIFY default image size when imageSize unset (spec: CSS length
  // via imageHeight/imageWidth/size, no verified default) — size-10 assumed.
  const sizeStyle: CSSProperties | undefined = column.imageSize
    ? { width: column.imageSize, height: column.imageSize }
    : undefined;
  const shape = column.circular ? 'rounded-full' : column.square ? 'rounded-none' : 'rounded-md';
  const ringClass = column.stacked
    ? `${RING_CLASSES[column.ring ?? 2] ?? 'ring-2'} ring-white dark:ring-gray-900`
    : '';
  // overlap is the -space-x step (spec §5: -space-x-1..8); applied as a
  // negative inline-start margin so RTL stacking mirrors correctly.
  const overlapStyle = (index: number): CSSProperties | undefined =>
    column.stacked && index > 0
      ? { marginInlineStart: `-${(column.overlap ?? 2) * 0.25}rem` }
      : undefined;

  return (
    <div
      className={`fi-ta-image flex items-center ${column.stacked ? '' : 'gap-1.5'} ${column.wrap && !column.stacked ? 'flex-wrap' : ''} ${ALIGN_JUSTIFY[alignment]}`.trim()}
    >
      {visible.map((src, index) => (
        <TableImage
          key={`${src}-${index}`}
          src={src}
          className={`${column.imageSize ? '' : 'size-10'} max-w-none object-cover object-center ${shape} ${ringClass}`.trim()}
          style={{ ...sizeStyle, ...overlapStyle(index) }}
        />
      ))}
      {remainder > 0 && (
        <span
          // Remainder badge (spec §5): rounded-full bg-gray-100
          // dark:bg-gray-800, text-sm medium gray-500. Sized to the image.
          className={`inline-flex ${column.imageSize ? '' : 'size-10'} shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400 ${ringClass}`.trim()}
          style={{ ...sizeStyle, ...overlapStyle(visible.length) }}
          title={`${remainder} more`}
        >
          +{remainder}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Select / text-input (008 / 010) — inline editable                   */
/* ------------------------------------------------------------------ */

function SelectCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  const disabled = isDisabled(column, ctx);
  const value = resolveValue(column, ctx);
  const options =
    column.selectOptions ??
    Object.entries(column.options ?? {}).map(([optionValue, label]) => ({
      value: optionValue,
      label,
    }));
  return (
    <div className="fi-ta-select w-full min-w-48">
      <InputWrapper>
        <InputSelect
          value={value === null || value === undefined ? '' : String(value)}
          disabled={disabled}
          aria-label={columnLabel(column)}
          onChange={(event) => commit(column, ctx, event.target.value)}
        >
          {/* TODO-VERIFY placeholder option behavior for blank state. */}
          <option value="" disabled={value !== null && value !== undefined && value !== ''}>
            {column.placeholder ?? ''}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </InputSelect>
      </InputWrapper>
    </div>
  );
}

function TextInputCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  const disabled = isDisabled(column, ctx);
  const value = resolveValue(column, ctx);
  const external = value === null || value === undefined ? '' : String(value);
  const [draft, setDraft] = useState(external);
  const [focused, setFocused] = useState(false);

  // Keep the draft in sync with record changes while not editing.
  useEffect(() => {
    if (!focused) setDraft(external);
  }, [external, focused]);

  const commitDraft = () => {
    if (draft === external) return;
    // Numeric inputs commit numbers so summaries/sorting stay numeric.
    // TODO-VERIFY original updateState casting for type('number').
    commit(column, ctx, column.inputType === 'number' && draft !== '' ? Number(draft) : draft);
  };

  return (
    <div className="fi-ta-text-input w-full min-w-48">
      <InputWrapper>
        <Input
          type={column.inputType ?? 'text'}
          value={draft}
          disabled={disabled}
          placeholder={column.placeholder}
          aria-label={columnLabel(column)}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            commitDraft(); // spec 010 §8: blur commits
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              commitDraft(); // spec 010 §8: enter commits
              event.currentTarget.blur();
            } else if (event.key === 'Escape') {
              setDraft(external);
              event.currentTarget.blur();
            }
          }}
        />
      </InputWrapper>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* View (012)                                                          */
/* ------------------------------------------------------------------ */

function ViewCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  if (column.render) return <>{column.render(ctx)}</>;
  // Fallback so a missing renderer is visible in development, never blank.
  return (
    <Callout color="warning" icon="o-exclamation-triangle" heading="Missing view renderer">
      Column “{column.name}” has no render function.
    </Callout>
  );
}

/* ------------------------------------------------------------------ */
/* Layouts (013–018)                                                   */
/* ------------------------------------------------------------------ */

function childContext<Row>(
  child: ColumnDef<Row>,
  ctx: ColumnContext<Row>,
): ColumnContext<Row> {
  return {
    record: ctx.record,
    value: child.getState ? child.getState(ctx.record) : getPathValue(ctx.record, child.name),
    // ctx.onUpdate is bound to the parent column by the engine, so it must
    // not be forwarded to children (it would write the wrong field). Child
    // inline edits persist via child.onUpdate. TODO-VERIFY engine contract
    // for per-child updates inside layouts (onRecordUpdate by child name).
    disabled: ctx.disabled,
  };
}

function renderChildren<Row>(column: ColumnDef<Row>, ctx: ColumnContext<Row>): ReactNode[] {
  return (column.columns ?? []).map((child, index) => (
    <div key={`${child.name}-${index}`} className="min-w-0">
      {renderColumnCell(child, childContext(child, ctx))}
    </div>
  ));
}

function PanelCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  const [collapsed, setCollapsed] = useState(column.collapsedByDefault ?? false);
  const collapsible = Boolean(column.collapsible);
  return (
    <div className="fi-ta-panel rounded-lg bg-gray-50 p-4 ring-1 ring-inset ring-gray-950/5 dark:bg-white/5 dark:ring-white/10">
      {collapsible && (
        <button
          type="button"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed((current) => !current)}
          className="mb-2 inline-flex cursor-pointer items-center gap-x-1.5 text-sm font-medium text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 dark:text-white dark:focus-visible:ring-primary-500"
        >
          <Icon name={collapsed ? 'o-chevron-right' : 'o-chevron-down'} size="sm" />
          {columnLabel(column)}
        </button>
      )}
      {!collapsed && <div className="flex flex-col gap-2">{renderChildren(column, ctx)}</div>}
    </div>
  );
}

function LayoutCell<Row>({ column, ctx }: { column: ColumnDef<Row>; ctx: ColumnContext<Row> }) {
  switch (column.kind) {
    case 'layout-panel':
      return <PanelCell column={column} ctx={ctx} />;
    case 'layout-grid': {
      const count = column.gridColumns && column.gridColumns > 0 ? column.gridColumns : 2;
      return (
        // Spec 014 §5: gap-1 or gap-3 responsive variants; breakpoint map
        // has no ColumnDef field — TODO-VERIFY. gap-3 used.
        <div
          className="fi-ta-grid grid gap-3"
          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        >
          {renderChildren(column, ctx)}
        </div>
      );
    }
    case 'layout-split':
      return (
        // Spec 016 §5: row items-center gap-3; from(breakpoint) stacking
        // has no ColumnDef field — TODO-VERIFY. Row with wrap used.
        <div className="fi-ta-split flex flex-wrap items-center gap-3">
          {renderChildren(column, ctx)}
        </div>
      );
    case 'layout-stack': {
      const alignment = column.alignment ?? 'start';
      const alignItems =
        alignment === 'center' ? 'items-center' : alignment === 'end' ? 'items-end' : 'items-start';
      return (
        // Spec 017 §5: space-y-1|2|3 via space(); no ColumnDef field —
        // TODO-VERIFY default. gap-1 used.
        <div className={`fi-ta-stack flex flex-col gap-1 ${alignItems}`}>
          {renderChildren(column, ctx)}
        </div>
      );
    }
    case 'layout-view':
      return <ViewCell column={column} ctx={ctx} />;
    case 'column-group':
      // Group header (colspan row) is engine chrome (spec 013 §4); if a
      // group reaches cell rendering, stack its children inline.
      return <div className="fi-ta-column-group flex flex-col gap-1">{renderChildren(column, ctx)}</div>;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export function renderColumnCell<Row>(
  column: ColumnDef<Row>,
  ctx: ColumnContext<Row>,
): ReactNode {
  switch (column.kind ?? 'text') {
    case 'text':
      return <TextCell column={column} ctx={ctx} badge={Boolean(column.badge)} />;
    case 'badge': // 002 deprecated alias of text badge mode
      return <TextCell column={column} ctx={ctx} badge />;
    case 'tags': {
      // 009: TextColumn with badge() preset; legacy limit() truncates list.
      const value = resolveValue(column, ctx);
      const items = toItems(value);
      const limited =
        column.limit && column.limit > 0 && items.length > column.limit
          ? items.slice(0, column.limit)
          : items;
      const hidden = items.length - limited.length;
      return (
        <div>
          <TextCell
            column={{ ...column, kind: 'text', limit: undefined }}
            ctx={{ ...ctx, value: limited }}
            badge
          />
          {hidden > 0 && (
            // TODO-VERIFY limited-list remainder label/expand control
            // (expandableLimitedList has no ColumnDef field).
            <span className="text-sm leading-6 text-gray-500 dark:text-gray-400">+{hidden} more</span>
          )}
        </div>
      );
    }
    case 'boolean': // 003 deprecated alias of icon boolean mode
    case 'icon':
      return <IconCell column={column} ctx={ctx} />;
    case 'checkbox':
      return <CheckboxCell column={column} ctx={ctx} />;
    case 'color':
      return <ColorCell column={column} ctx={ctx} />;
    case 'image':
      return <ImageCell column={column} ctx={ctx} />;
    case 'select':
      return <SelectCell column={column} ctx={ctx} />;
    case 'text-input':
      return <TextInputCell column={column} ctx={ctx} />;
    case 'toggle':
      return <ToggleCell column={column} ctx={ctx} />;
    case 'view':
      return <ViewCell column={column} ctx={ctx} />;
    case 'column-group':
    case 'layout-grid':
    case 'layout-panel':
    case 'layout-split':
    case 'layout-stack':
    case 'layout-view':
      return <LayoutCell column={column} ctx={ctx} />;
  }
}
