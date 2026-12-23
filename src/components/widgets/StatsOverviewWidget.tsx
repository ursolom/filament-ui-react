/**
 * StatsOverviewWidget + Stat — WIDGET-003
 *
 * Spec: 03-components/widgets/stats-overview-widget.md.
 * VERIFIED (§5): stat card rounded-xl bg-white p-6 shadow-sm ring-1
 * gray-950/5 (dark gray-900/white-10), focus ring-2 primary; label text-sm
 * font-medium gray-500/400 with icon gray-400/500 gap-x-2; value text-3xl
 * (30/36) font-semibold tracking-tight tabular-nums gray-950/white;
 * description text-sm gray-500/400 flex gap-x-1, coloured variant --text +
 * icon color-500; sparkline absolute inset-x-0 bottom-0 rounded-b-xl
 * overflow-hidden, canvas h-6 (24px), bg color-50/dark color-400/10,
 * border color-500/400; content grid gap-y-2. Widget columnSpan 'full'.
 * Placeholder value text-3xl font-medium gray (§7). Polling 5s where used
 * (§8 — trait use in class still to verify per spec; honoured via Widget).
 *
 * Sparkline is inline SVG (no chart library; see types.ts Resolved (pinned source) on
 * Chart.js version/defaults). Colours come from token CSS vars only.
 */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { getSemanticColorStyle, type FilamentColor } from '../primitives/colors';
import { Icon } from '../primitives/Icon';
import { resolveGridProps } from '../schemas/gridUtils';
import { Widget } from './Widget';
import type { ColumnsConfig, StatDef, StatsOverviewWidgetProps } from './types';

type ColorVars = CSSProperties & { [key: `--${string}`]: string };

/** Expose a semantic ramp as --wi-c-* so widgets.css can apply dark twins. */
export function chartColorVars(color: FilamentColor): ColorVars {
  return {
    '--wi-c-50': `var(--${color}-50)`,
    '--wi-c-400': `var(--${color}-400)`,
    '--wi-c-500': `var(--${color}-500)`,
    '--wi-c-600': `var(--${color}-600)`,
  };
}

function Sparkline({ data, color }: { data: number[]; color: FilamentColor }) {
  const width = 100;
  const height = 24; // h-6 canvas (VERIFIED)
  const series = data.filter((value) => Number.isFinite(value));
  if (series.length === 0) return null;
  const seriesMin = Math.min(...series);
  const seriesRange = Math.max(...series) - seriesMin;
  // Degenerate series (all-equal or single point) render as the flat
  // line they are — never fabricate a wave the data does not contain.
  const points =
    series.length < 2
      ? [
          [0, height / 2],
          [width, height / 2],
        ] as const
      : series.map((value, i) => {
          const x = (i / (series.length - 1)) * width;
          // Small inset so the stroke is not clipped at the extremes.
          const y =
            seriesRange === 0
              ? height / 2
              : 2 + (1 - (value - seriesMin) / seriesRange) * (height - 4);
          return [x, y] as const;
        });
  // Smooth path through every point (Chart.js-style tension), pinned to
  // the card bottom by .fi-wi-stats-overview-stat-chart (absolute
  // inset-x-0 bottom-0); the area path closes along the bottom edge.
  const linePath =
    points.length < 2
      ? `M 0 ${points[0]?.[1] ?? height / 2} L ${width} ${points[0]?.[1] ?? height / 2}`
      : points
          .map(([x, y], i) => {
            if (i === 0) return `M ${x} ${y}`;
            const [px, py] = points[i - 1];
            const [nx, ny] = points[Math.min(i + 1, points.length - 1)];
            const [ppx, ppy] = points[Math.max(i - 2, 0)];
            const c1x = px + (x - ppx) / 6;
            const c1y = py + (y - ppy) / 6;
            const c2x = x - (nx - px) / 6;
            const c2y = y - (ny - py) / 6;
            return `C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x} ${y}`;
          })
          .join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <div
      className="fi-wi-stats-overview-stat-chart"
      style={chartColorVars(color)}
      aria-hidden="true"
      data-sparkline=""
    >
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" focusable="false">
        <path className="fi-wi-chart-fill" d={areaPath} />
        <path className="fi-wi-chart-line" d={linePath} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}


/**
 * KPI count-up (Smooth mode only): numeric stat values tween
 * from the previous value (0 on mount) with easeOutExpo.
 * Prefix/suffix/decimals/grouping of the original string are
 * preserved ("$1,234.50", "98%"). Classic/reduced-motion and
 * non-numeric values render instantly, unchanged.
 */
export function parseStatValue(value: ReactNode): {
  prefix: string;
  amount: number;
  suffix: string;
  decimals: number;
  grouped: boolean;
} | null {
  const text = typeof value === 'number' ? String(value) : value;
  if (typeof text !== 'string') return null;
  const match = text.match(/^([^0-9-]*)(-?[0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  if (!match) return null;
  const [, prefix, numeric, suffix] = match;
  const amount = Number(numeric.replace(/,/g, ''));
  if (!Number.isFinite(amount)) return null;
  return {
    prefix,
    amount,
    suffix,
    decimals: numeric.includes('.') ? numeric.split('.')[1].length : 0,
    grouped: numeric.includes(','),
  };
}

export function formatStatValue(
  parsed: NonNullable<ReturnType<typeof parseStatValue>>,
  amount: number,
): string {
  const fixed = amount.toFixed(parsed.decimals);
  const [int, frac] = fixed.split('.');
  const groupedInt = parsed.grouped
    ? Number(int).toLocaleString('en-US')
    : int;
  return `${parsed.prefix}${groupedInt}${frac ? `.${frac}` : ''}${parsed.suffix}`;
}

function smoothCountEnabled(): boolean {
  return (
    typeof document !== 'undefined' &&
    document.documentElement.dataset.motion === 'smooth' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function AnimatedStatValue({ value }: { value: ReactNode }) {
  const parsed = parseStatValue(value);
  const [display, setDisplay] = useState<ReactNode>(value);
  const previous = useRef<number | null>(null);

  useEffect(() => {
    if (!parsed || !smoothCountEnabled()) {
      previous.current = parsed?.amount ?? null;
      setDisplay(value);
      return;
    }
    const from = previous.current ?? 0;
    const to = parsed.amount;
    previous.current = to;
    if (from === to) {
      setDisplay(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 750;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(2, -10 * t);
      setDisplay(formatStatValue(parsed, from + (to - from) * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
      else setDisplay(value);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <>{display}</>;
}

/** Single stat card (WIDGET-003 §10 `<Stat …/>`). */
export function Stat({
  label,
  value,
  icon,
  description,
  descriptionIcon,
  descriptionIconPosition = 'before',
  color,
  chart,
  chartColor,
  href,
  openUrlInNewTab = false,
  onClick,
  placeholder = false,
  className = '',
}: StatDef) {
  const sparklineColor = chartColor ?? color ?? 'primary';
  const descriptionStyle =
    color && color !== 'gray'
      ? { ...chartColorVars(color), ...getSemanticColorStyle(color, 'text') }
      : undefined;
  const classes = [
    'fi-wi-stats-overview-stat',
    chart?.length ? 'fi-wi-stats-overview-stat-has-chart' : '',
    href || onClick ? 'fi-wi-stats-overview-stat-clickable' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const descriptionIconNode = descriptionIcon ? (
    <Icon name={descriptionIcon} size="sm" className="fi-wi-stats-overview-stat-description-icon" />
  ) : null;

  const content = (
    <>
      <div className="fi-wi-stats-overview-stat-content">
        <div className="fi-wi-stats-overview-stat-label">
          {icon ? <Icon name={icon} size="md" className="fi-wi-stats-overview-stat-label-icon" /> : null}
          <span>{label}</span>
        </div>
        <div
          className={`fi-wi-stats-overview-stat-value${placeholder ? ' fi-wi-stats-overview-stat-value-placeholder' : ''}`}
        >
          {placeholder ? value : <AnimatedStatValue value={value} />}
        </div>
        {description != null || descriptionIcon ? (
          <div
            className={`fi-wi-stats-overview-stat-description${descriptionStyle ? ' fi-color' : ''}`}
            style={descriptionStyle}
          >
            {descriptionIconPosition === 'before' ? descriptionIconNode : null}
            {description != null ? <span>{description}</span> : null}
            {descriptionIconPosition === 'after' ? descriptionIconNode : null}
          </div>
        ) : null}
      </div>
      {chart?.length ? <Sparkline data={chart} color={sparklineColor} /> : null}
    </>
  );

  if (href) {
    return (
      <a
        className={classes}
        href={href}
        target={openUrlInNewTab ? '_blank' : undefined}
        rel={openUrlInNewTab ? 'noopener noreferrer' : undefined}
        onClick={onClick}
      >
        {content}
      </a>
    );
  }
  if (onClick) {
    return (
      <button type="button" className={classes} onClick={onClick}>
        {content}
      </button>
    );
  }
  return <div className={classes}>{content}</div>;
}

/** StatsOverviewWidget::getColumns() (StatsOverviewWidget.php:65-82):
 *  3 columns, except counts ≡ 1 (mod 3) and >= 4 use 4 — at the @xl
 *  container breakpoint (source also sets !@lg to the same count). */
export function statsDefaultColumns(count: number): ColumnsConfig {
  return { '@xl': count >= 4 && count % 3 === 1 ? 4 : 3 };
}

/**
 * Stats overview widget (WIDGET-003): columnSpan 'full' by default, optional
 * heading/description above the inner stat grid.
 */
export function StatsOverviewWidget({
  stats,
  heading,
  description,
  columns,
  columnSpan = 'full',
  ...widgetProps
}: StatsOverviewWidgetProps) {
  const grid = resolveGridProps(columns ?? statsDefaultColumns(stats.length));

  return (
    <Widget columnSpan={columnSpan} {...widgetProps}>
      <div className="fi-wi-stats-overview">
        {heading != null || description != null ? (
          <div className="fi-wi-stats-overview-header">
            {heading != null ? <h2 className="fi-wi-stats-overview-heading">{heading}</h2> : null}
            {description != null ? (
              <p className="fi-wi-stats-overview-description">{description}</p>
            ) : null}
          </div>
        ) : null}
        {/* fi-grid-ctn: default columns are container-query based
            (@xl), so the grid needs a container ancestor — without
            one the queries never match and cards stack full-width.
            Same wrapper Grid/Section/Form render around fi-grid. */}
        <div className="fi-grid-ctn">
          <div
            className={`fi-wi-stats-overview-stats fi-grid ${grid.className}`.trim()}
            style={grid.style}
          >
            {stats.length === 0 ? (
              <p className="fi-wi-stats-overview-empty">No data to display</p>
            ) : (
              stats.map((stat, i) => <Stat key={i} {...stat} />)
            )}
          </div>
        </div>
      </div>
    </Widget>
  );
}
