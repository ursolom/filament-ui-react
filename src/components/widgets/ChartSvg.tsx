/**
 * ChartSvg — client-side SVG renderer for WIDGET-004..012.
 *
 * The original is Chart.js-backed (WIDGET-004 §3/§10), but the spec does not
 * pin a Chart.js version and its JS-renderer option defaults / type-specific
 * scales are UNVERIFIED (§13, WIDGET-005..012 §5). Until verified, charts
 * render as SVG honouring the verified rules only:
 * - dataset bg color-50 / dark color-400/10, border color-500 / dark
 *   color-400; default gray-100/800 bg, gray-400 border (WIDGET-004 §5)
 * - grid gray-200 / dark gray-800; text gray-500/400 (§5)
 * - tooltip bg black/80, white text, white/20 border (§5, via token mixes)
 * - frame aspect handled by ChartWidget CSS (§5)
 * Chart.js ^4.4.7 is the primary renderer (ChartJs.tsx, legend bottom);
 * this SVG fallback honours stacked bars, slice/dataset legend toggles,
 * and clamps negative pie values to 0 (never abs()).
 *
 * Colours are token CSS vars only (chartColorVars → --wi-c-*), so Demo/Prod
 * themes and dark mode recolour charts without re-render.
 */

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FloatingPortal } from '../primitives/FloatingPortal';
import type { FilamentColor } from '../primitives/colors';
import { chartColorVars } from './StatsOverviewWidget';
import type {
  ChartData,
  ChartDataset,
  ChartOptions,
  ChartPoint,
  ChartType,
} from './types';

const PALETTE: FilamentColor[] = ['primary', 'success', 'info', 'warning', 'danger', 'gray'];
const PIE_TYPES: ChartType[] = ['pie', 'doughnut', 'polarArea'];

interface TooltipState {
  x: number; // px within frame
  y: number;
  title?: string;
  lines: string[];
}

export interface ChartSvgProps {
  type: ChartType;
  data: ChartData;
  options?: ChartOptions;
  /** Widget default dataset colour ('primary', WIDGET-004 §6). */
  color?: FilamentColor;
  onDataPointClick?: (info: {
    datasetIndex: number;
    index: number;
    label?: string;
    value: number | ChartPoint;
  }) => void;
}

function numericValues(dataset: ChartDataset): number[] {
  return dataset.data.map((d) => (typeof d === 'number' ? d : d.y));
}

function pointValues(dataset: ChartDataset): ChartPoint[] {
  return dataset.data.map((d) =>
    typeof d === 'number' ? { x: 0, y: d } : d,
  );
}

/** Nice axis ticks (Resolved (pinned source) Chart.js tick algorithm/defaults). */
function ticks(min: number, max: number, count = 5): number[] {
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const rawStep = (max - min) / count;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step =
    [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= rawStep) ??
    10 * magnitude;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const out: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) {
    out.push(Math.round(v / step) * step);
  }
  return out;
}

function formatTick(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1000) {
    const compact = value / 1000;
    return `${Number.isInteger(compact) ? compact : compact.toFixed(1)}k`;
  }
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100);
}

function truncateLabel(label: string, maxChars: number): string {
  return label.length > maxChars ? `${label.slice(0, Math.max(1, maxChars - 1))}…` : label;
}

function polar(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startAngle: number,
  endAngle: number,
): string {
  const large = endAngle - startAngle > 180 ? 1 : 0;
  const [x1, y1] = polar(cx, cy, rOuter, startAngle);
  const [x2, y2] = polar(cx, cy, rOuter, endAngle);
  if (rInner <= 0) {
    return `M ${cx} ${cy} L ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} Z`;
  }
  const [x3, y3] = polar(cx, cy, rInner, endAngle);
  const [x4, y4] = polar(cx, cy, rInner, startAngle);
  return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${large} 0 ${x4} ${y4} Z`;
}

export function ChartSvg({ type, data, options, color = 'primary', onDataPointClick }: ChartSvgProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 600, height: 400 });
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [hidden, setHidden] = useState<ReadonlySet<number>>(new Set());
  const [hiddenSlices, setHiddenSlices] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    const el = frameRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setSize({ width: rect.width, height: rect.height });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const palette = useMemo(
    () => [color, ...PALETTE.filter((c) => c !== color)],
    [color],
  );
  const datasetColor = (dataset: ChartDataset, index: number): FilamentColor =>
    typeof dataset.color === 'string'
      ? dataset.color
      : palette[index % palette.length];
  const sliceColor = (dataset: ChartDataset, index: number): FilamentColor =>
    Array.isArray(dataset.color)
      ? dataset.color[index % dataset.color.length]
      : typeof dataset.color === 'string' && data.datasets.length > 1
        ? dataset.color
        : palette[index % palette.length];

  const visibleDatasets = data.datasets
    .map((dataset, index) => ({ dataset, index }))
    .filter(({ dataset, index }) => !dataset.hidden && !hidden.has(index));
  const labels = data.labels ?? [];
  const isPieLike = PIE_TYPES.includes(type);
  const horizontal = type === 'bar' && options?.indexAxis === 'y';
  const clickable = Boolean(onDataPointClick);

  const showTooltip = (x: number, y: number, title: string | undefined, lines: string[]) =>
    setTooltip({ x, y, title, lines });
  const hideTooltip = () => setTooltip(null);

  const pointHandlers = (
    datasetIndex: number,
    index: number,
    x: number,
    y: number,
    title: string | undefined,
    lines: string[],
    baseClass = '',
  ) => ({
    onMouseEnter: () => showTooltip(x, y, title, lines),
    onMouseLeave: hideTooltip,
    onFocus: clickable ? () => showTooltip(x, y, title, lines) : undefined,
    onBlur: clickable ? hideTooltip : undefined,
    tabIndex: clickable ? 0 : undefined,
    role: clickable ? ('button' as const) : undefined,
    'aria-label': clickable
      ? [title, ...lines].filter(Boolean).join(': ')
      : undefined,
    onKeyDown: onDataPointClick
      ? (event: { key: string; preventDefault(): void }) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onDataPointClick({
              datasetIndex,
              index,
              label: labels[index],
              value: data.datasets[datasetIndex].data[index],
            });
          }
        }
      : undefined,
    onClick: onDataPointClick
      ? () =>
          onDataPointClick({
            datasetIndex,
            index,
            label: labels[index],
            value: data.datasets[datasetIndex].data[index],
          })
      : undefined,
    className: [baseClass, clickable ? 'fi-wi-chart-point-clickable' : ''].filter(Boolean).join(' ') || undefined,
  });

  /* ---------------- cartesian (line/bar/scatter/bubble) ---------------- */
  function renderCartesian(): ReactNode {
    const longestLabel = Math.max(0, ...labels.map((l) => l.length));
    // Y-axis tick labels must never clip: size the left margin from the
    // widest formatted tick (same tick domain as the axis below).
    const provisionalY = visibleDatasets.flatMap(({ dataset }) =>
      numericValues(dataset),
    );
    const widestTick = Math.max(
      0,
      ...ticks(Math.min(...provisionalY, 0), Math.max(...provisionalY, 0)).map(
        (t) => formatTick(t).length,
      ),
    );
    const margin = {
      top: 8,
      right: 12,
      bottom: 28,
      // Horizontal bars carry category names on the left axis; reserve
      // room for them (truncated) instead of clipping at a fixed 44px.
      left: horizontal
        ? Math.min(176, Math.max(72, longestLabel * 6.5 + 16))
        : Math.max(36, widestTick * 7 + 14),
    };
    const plotW = Math.max(10, size.width - margin.left - margin.right);
    const plotH = Math.max(10, size.height - margin.top - margin.bottom);
    const isXY = type === 'scatter' || type === 'bubble';

    const stacked =
      type === 'bar' &&
      (options?.stacked === true ||
        (options?.scales as { x?: { stacked?: boolean }; y?: { stacked?: boolean } } | undefined)
          ?.x?.stacked === true ||
        (options?.scales as { x?: { stacked?: boolean }; y?: { stacked?: boolean } } | undefined)
          ?.y?.stacked === true);
    // Stacked domain: per-category positive/negative sums, not raw values.
    const stackedSums = stacked
      ? labels.map((_, i) => {
          let pos = 0;
          let neg = 0;
          for (const { dataset } of visibleDatasets) {
            const v = numericValues(dataset)[i] ?? 0;
            if (v >= 0) pos += v;
            else neg += v;
          }
          return [pos, neg];
        }).flat()
      : [];
    const allY = stacked
      ? stackedSums
      : visibleDatasets.flatMap(({ dataset }) => numericValues(dataset));
    const allX = isXY
      ? visibleDatasets.flatMap(({ dataset }) => pointValues(dataset).map((p) => p.x))
      : [];
    // Bar begins at zero (Resolved (pinned source) Chart.js scale defaults).
    const yMin = type === 'bar' ? Math.min(0, ...allY) : Math.min(...allY, 0);
    const yMax = Math.max(...allY, 0);
    const yTicks = ticks(yMin, yMax);
    const yLo = yTicks[0];
    const yHi = yTicks[yTicks.length - 1];
    const xTicks = isXY ? ticks(Math.min(...allX), Math.max(...allX)) : [];
    const xLo = isXY ? xTicks[0] : 0;
    const xHi = isXY ? xTicks[xTicks.length - 1] : Math.max(1, labels.length - 1);

    const scaleX = (v: number) => margin.left + ((v - xLo) / (xHi - xLo || 1)) * plotW;
    // Horizontal bars: the value axis runs along X over the tick domain.
    const scaleValueX = (v: number) =>
      margin.left + ((v - yLo) / (yHi - yLo || 1)) * plotW;
    const scaleY = (v: number) => margin.top + (1 - (v - yLo) / (yHi - yLo || 1)) * plotH;
    const categoryX = (i: number, count: number) =>
      margin.left + (count <= 1 ? plotW / 2 : (i / (count - 1)) * plotW);
    const categoryY = (i: number, count: number) =>
      margin.top + ((i + 0.5) / Math.max(1, count)) * plotH;

    const grid: ReactNode[] = [];
    if (horizontal) {
      for (const t of yTicks) {
        const x = scaleValueX(t);
        grid.push(
          <g key={`gx-${t}`}>
            <line className="fi-wi-chart-grid" x1={x} y1={margin.top} x2={x} y2={margin.top + plotH} />
            <text className="fi-wi-chart-tick" x={x} y={margin.top + plotH + 18} textAnchor="middle">
              {formatTick(t)}
            </text>
          </g>,
        );
      }
      labels.forEach((label, i) => {
        grid.push(
          <text key={`ly-${i}`} className="fi-wi-chart-tick" x={margin.left - 8} y={categoryY(i, labels.length) + 4} textAnchor="end">
            {truncateLabel(label, Math.floor((margin.left - 12) / 6.5))}
          </text>,
        );
      });
    } else {
      for (const t of yTicks) {
        const y = scaleY(t);
        grid.push(
          <g key={`gy-${t}`}>
            <line className="fi-wi-chart-grid" x1={margin.left} y1={y} x2={margin.left + plotW} y2={y} />
            <text className="fi-wi-chart-tick" x={margin.left - 8} y={y + 4} textAnchor="end">
              {formatTick(t)}
            </text>
          </g>,
        );
      }
      if (isXY) {
        for (const t of xTicks) {
          grid.push(
            <text key={`tx-${t}`} className="fi-wi-chart-tick" x={scaleX(t)} y={margin.top + plotH + 18} textAnchor="middle">
              {formatTick(t)}
            </text>,
          );
        }
      } else {
        const labelStep = Math.max(1, Math.ceil(labels.length / Math.max(1, Math.floor(plotW / 72))));
        labels.forEach((label, i) => {
          if (i % labelStep !== 0 && i !== labels.length - 1) return;
          const x = type === 'bar'
            ? margin.left + ((i + 0.5) / Math.max(1, labels.length)) * plotW
            : categoryX(i, labels.length);
          grid.push(
            <text key={`lx-${i}`} className="fi-wi-chart-tick" x={x} y={margin.top + plotH + 18} textAnchor="middle">
              {label}
            </text>,
          );
        });
      }
    }

    const series: ReactNode[] = [];

    if (type === 'line') {
      for (const { dataset, index } of visibleDatasets) {
        const values = numericValues(dataset);
        const pts = values.map((v, i) => [categoryX(i, values.length), scaleY(v)] as const);
        const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
        const baseline = scaleY(Math.max(yLo, Math.min(0, yHi)));
        series.push(
          <g key={index} style={chartColorVars(datasetColor(dataset, index))}>
            {dataset.fill ? (
              <polygon
                className="fi-wi-chart-fill"
                points={`${pts[0]?.[0] ?? margin.left},${baseline} ${line} ${pts[pts.length - 1]?.[0] ?? margin.left},${baseline}`}
              />
            ) : null}
            <polyline
              className="fi-wi-chart-line"
              points={line}
              strokeDasharray={dataset.borderDash?.join(' ')}
            />
            {pts.map(([x, y], i) => (
              <circle
                key={i}
                                cx={x}
                cy={y}
                r={3}
                {...pointHandlers(index, i, x, y, labels[i], [
                  `${dataset.label ? `${dataset.label}: ` : ''}${formatTick(values[i])}`,
                ], 'fi-wi-chart-dot')}
              />
            ))}
          </g>,
        );
      }
    } else if (type === 'bar') {
      const categories = Math.max(1, labels.length);
      const groupCount = stacked ? 1 : Math.max(1, visibleDatasets.length);
      // Cumulative stack bases per category (positive/negative separately).
      const stackBase = labels.map(() => ({ pos: 0, neg: 0 }));
      visibleDatasets.forEach(({ dataset, index }, groupIndex) => {
        const values = numericValues(dataset);
        series.push(
          <g key={index} style={chartColorVars(datasetColor(dataset, index))}>
            {values.map((v, i) => {
              const band = (horizontal ? plotH : plotW) / categories;
              const barSize = (band * 0.8) / groupCount;
              const offset = band * 0.1 + (stacked ? 0 : groupIndex * barSize);
              const base = stacked
                ? v >= 0
                  ? stackBase[i].pos
                  : stackBase[i].neg
                : 0;
              if (stacked) {
                if (v >= 0) stackBase[i].pos += v;
                else stackBase[i].neg += v;
              }
              const from = base;
              const to = base + v;
              const handlers = pointHandlers(index, i, 0, 0, labels[i], [
                `${dataset.label ? `${dataset.label}: ` : ''}${formatTick(v)}`,
              ], 'fi-wi-chart-bar');
              const barStyle = Array.isArray(dataset.color)
                ? chartColorVars(sliceColor(dataset, i))
                : undefined;
              if (horizontal) {
                const x = Math.min(scaleValueX(from), scaleValueX(to));
                const y = margin.top + i * band + offset;
                const width = Math.max(0, Math.abs(scaleValueX(to) - scaleValueX(from)));
                return (
                  <rect
                    key={i}
                    style={barStyle}
                    x={x}
                    y={y}
                    width={width}
                    height={barSize}
                    data-stack-base={stacked ? base : undefined}
                    {...handlers}
                    onMouseEnter={() => showTooltip(x + width / 2, y, labels[i], [`${dataset.label ? `${dataset.label}: ` : ''}${formatTick(v)}`])}
                  />
                );
              }
              const x = margin.left + i * band + offset;
              const y = Math.min(scaleY(from), scaleY(to));
              return (
                <rect
                  key={i}
                  style={barStyle}
                  x={x}
                  y={y}
                  width={barSize}
                  height={Math.max(0, Math.abs(scaleY(to) - scaleY(from)))}
                  data-stack-base={stacked ? base : undefined}
                  {...handlers}
                  onMouseEnter={() => showTooltip(x + barSize / 2, y, labels[i], [`${dataset.label ? `${dataset.label}: ` : ''}${formatTick(v)}`])}
                />
              );
            })}
          </g>,
        );
      });
    } else {
      // scatter / bubble
      for (const { dataset, index } of visibleDatasets) {
        series.push(
          <g key={index} style={chartColorVars(datasetColor(dataset, index))}>
            {pointValues(dataset).map((p, i) => {
              const x = scaleX(p.x);
              const y = scaleY(p.y);
              return (
                <circle
                  key={i}
                                    cx={x}
                  cy={y}
                  r={type === 'bubble' ? Math.max(2, p.r ?? 5) : 3}
                  {...pointHandlers(index, i, x, y, dataset.label, [
                    `(${formatTick(p.x)}, ${formatTick(p.y)})${type === 'bubble' && p.r != null ? ` r=${formatTick(p.r)}` : ''}`,
                  ], 'fi-wi-chart-bubble')}
                />
              );
            })}
          </g>,
        );
      }
    }

    return (
      <>
        {grid}
        {series}
      </>
    );
  }

  /* ---------------- pie / doughnut / polarArea ---------------- */
  function renderPieLike(): ReactNode {
    const cx = size.width / 2;
    const cy = size.height / 2;
    const rMax = Math.max(10, Math.min(size.width, size.height) / 2 - 12);
    const nodes: ReactNode[] = [];

    visibleDatasets.forEach(({ dataset, index: datasetIndex }, ringIndex) => {
      // Negative pie/doughnut/polar values clamp to 0 — abs() would
      // invent a slice Chart.js never draws.
      const values = numericValues(dataset).map((v, i) =>
        hiddenSlices.has(i) && visibleDatasets.length === 1
          ? 0
          : Math.max(0, v),
      );
      const total = values.reduce((sum, v) => sum + v, 0) || 1;
      const ringWidth = rMax / Math.max(1, visibleDatasets.length);
      const rOuter = rMax - ringIndex * ringWidth;
      const cutoutPct =
        type === 'doughnut'
          ? Math.min(95, Math.max(0, parseFloat(options?.cutout ?? '50') || 50)) / 100
          : 0;
      const rInner = type === 'polarArea' ? 0 : Math.max(0, rOuter - ringWidth + (ringIndex === visibleDatasets.length - 1 ? ringWidth * cutoutPct : 0));
      const maxValue = Math.max(...values, 1);
      let angle = 0;

      values.forEach((value, i) => {
        const sweep = type === 'polarArea' ? 360 / Math.max(1, values.length) : (value / total) * 360;
        const start = angle;
        const end = angle + sweep;
        angle = end;
        if (sweep <= 0) return;
        const r = type === 'polarArea' ? (value / maxValue) * rOuter : rOuter;
        const [tx, ty] = polar(cx, cy, r, start + sweep / 2);
        nodes.push(
          <path
            key={`${datasetIndex}-${i}`}
                        style={chartColorVars(sliceColor(dataset, i))}
            d={arcPath(cx, cy, r, type === 'polarArea' ? 0 : rInner, start, Math.min(end, start + 359.999))}
            {...pointHandlers(datasetIndex, i, tx, ty, labels[i], [
              `${dataset.label ? `${dataset.label}: ` : ''}${formatTick(value)}`,
            ], 'fi-wi-chart-slice')}
          />,
        );
      });

      if (type === 'polarArea') {
        // Radial grid rings (Resolved (pinned source) Chart.js r-scale defaults).
        for (let ring = 1; ring <= 4; ring += 1) {
          nodes.unshift(
            <circle key={`ring-${datasetIndex}-${ring}`} className="fi-wi-chart-grid-fill-none" cx={cx} cy={cy} r={(rMax / 4) * ring} />,
          );
        }
      }
    });

    return nodes;
  }

  /* ---------------- radar ---------------- */
  function renderRadar(): ReactNode {
    const cx = size.width / 2;
    const cy = size.height / 2;
    const rMax = Math.max(10, Math.min(size.width, size.height) / 2 - 40);
    const axes = Math.max(3, labels.length);
    const all = visibleDatasets.flatMap(({ dataset }) => numericValues(dataset));
    const max = Math.max(...all, 1);
    const nodes: ReactNode[] = [];

    for (let ring = 1; ring <= 4; ring += 1) {
      const pts = Array.from({ length: axes }, (_, i) =>
        polar(cx, cy, (rMax / 4) * ring, (i / axes) * 360).join(','),
      ).join(' ');
      nodes.push(<polygon key={`ring-${ring}`} className="fi-wi-chart-grid-fill-none" points={pts} />);
    }
    for (let i = 0; i < axes; i += 1) {
      const [x, y] = polar(cx, cy, rMax, (i / axes) * 360);
      const [lx, ly] = polar(cx, cy, rMax + 16, (i / axes) * 360);
      nodes.push(
        <g key={`axis-${i}`}>
          <line className="fi-wi-chart-grid" x1={cx} y1={cy} x2={x} y2={y} />
          {labels[i] ? (
            <text className="fi-wi-chart-tick" x={lx} y={ly + 4} textAnchor="middle">
              {labels[i]}
            </text>
          ) : null}
        </g>,
      );
    }
    for (const { dataset, index } of visibleDatasets) {
      const values = numericValues(dataset);
      const pts = values.map((v, i) =>
        polar(cx, cy, (Math.max(0, v) / max) * rMax, (i / axes) * 360),
      );
      nodes.push(
        <g key={index} style={chartColorVars(datasetColor(dataset, index))}>
          <polygon className="fi-wi-chart-radar-area" points={pts.map((p) => p.join(',')).join(' ')} />
          {pts.map(([x, y], i) => (
            <circle
              key={i}
                            cx={x}
              cy={y}
              r={3}
              {...pointHandlers(index, i, x, y, labels[i], [
                `${dataset.label ? `${dataset.label}: ` : ''}${formatTick(values[i])}`,
              ], 'fi-wi-chart-dot')}
            />
          ))}
        </g>,
      );
    }
    return nodes;
  }

  /* ---------------- legend ---------------- */
  const legendItems =
    options?.legend === false
      ? []
      : isPieLike && data.datasets.length === 1
        ? labels.map((label, i) => ({
            key: i,
            label,
            color: sliceColor(data.datasets[0], i),
            toggleIndex: null as number | null,
            sliceIndex: i as number | null,
          }))
        : data.datasets
            .map((dataset, i) => ({
              key: i,
              label: dataset.label ?? `Dataset ${i + 1}`,
              color: datasetColor(dataset, i),
              toggleIndex: i as number | null,
              sliceIndex: null as number | null,
            }))
            .filter((item) => data.datasets.length > 1 || data.datasets[0]?.label);

  const toggleDataset = (index: number) =>
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const toggleSlice = (index: number) =>
    setHiddenSlices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const legendNode = (
    legendItems.length ? (
        <div className="fi-wi-chart-legend">
          {legendItems.map((item) => {
            const isHidden =
              (item.toggleIndex != null && hidden.has(item.toggleIndex)) ||
              (item.sliceIndex != null && hiddenSlices.has(item.sliceIndex));
            const swatch = (
              <span
                className="fi-wi-chart-legend-swatch"
                style={chartColorVars(item.color)}
                aria-hidden="true"
              />
            );
            return item.toggleIndex != null || item.sliceIndex != null ? (
              <button
                key={item.key}
                type="button"
                className={`fi-wi-chart-legend-item${isHidden ? ' fi-wi-chart-legend-item-hidden' : ''}`}
                aria-pressed={!isHidden}
                onClick={() =>
                  item.sliceIndex != null
                    ? toggleSlice(item.sliceIndex)
                    : toggleDataset(item.toggleIndex as number)
                }
              >
                {swatch}
                <span>{item.label}</span>
              </button>
            ) : (
              <span key={item.key} className="fi-wi-chart-legend-item">
                {swatch}
                <span>{item.label}</span>
              </span>
            );
          })}
        </div>
      ) : null
  );

  return (
    <div className="fi-wi-chart-canvas">
      {options?.legendPosition === 'top' ? legendNode : null}
      <div className="fi-wi-chart-plot" ref={frameRef}>
      <svg
        className="fi-wi-chart-svg"
        viewBox={`0 0 ${size.width} ${size.height}`}
        aria-hidden={clickable ? undefined : true}
        focusable="false"
      >
        {isPieLike ? renderPieLike() : type === 'radar' ? renderRadar() : renderCartesian()}
      </svg>
      {tooltip ? (
        <FloatingPortal
          anchorRef={frameRef}
          anchorPoint={{ x: tooltip.x, y: tooltip.y }}
          placement="top"
          offset={8}
        >
          <div className="fi-wi-chart-tooltip fi-wi-chart-tooltip-portal" role="tooltip">
            {tooltip.title ? <div className="fi-wi-chart-tooltip-title">{tooltip.title}</div> : null}
            {tooltip.lines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        </FloatingPortal>
      ) : null}
      </div>
      {options?.legendPosition === 'top' ? null : legendNode}
    </div>
  );
}
