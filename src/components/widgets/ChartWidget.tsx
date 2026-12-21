/**
 * ChartWidget (base) + typed subclasses — WIDGET-004..012
 *
 * Spec: 03-components/widgets/chart-widget.md and the eight thin subclass
 * specs (line/bar/pie/doughnut/polar-area/radar/scatter/bubble), each fixing
 * only getType(). React guidance (§10): `<ChartWidget type=…>`; typed
 * wrappers below keep the subclass names available for parity.
 *
 * VERIFIED (WIDGET-004 §5/§6/§7): Section chrome; frame mx-auto w-full flex
 * center, aspect-square → aspect-[1.5] at ≥sm/container-sm; $color='primary'
 * default; maxHeight caps frame; isCollapsible; filters select or
 * filtersForm; empty state (p-0) with heading/description/icon/actions;
 * filter change redraws; polling refresh; assistive content for SR.
 * Rendering is SVG until Chart.js version/defaults are verified
 * (see ChartSvg.tsx / types.ts TODO-VERIFY).
 */

import { EmptyState } from '../primitives/EmptyState';
import { InputSelect } from '../primitives/InputSelect';
import { Section } from '../primitives/Section';
import { ChartSvg } from './ChartSvg';
import { Widget } from './Widget';
import type { ChartWidgetProps, TypedChartWidgetProps } from './types';

function isChartEmpty(props: ChartWidgetProps): boolean {
  return (
    props.data.datasets.length === 0 ||
    props.data.datasets.every((dataset) => dataset.data.length === 0)
  );
}

/** Default sr-only assistive table from labels/datasets (WIDGET-004 §8). */
function AssistiveTable({ data }: Pick<ChartWidgetProps, 'data'>) {
  const labels = data.labels ?? [];
  return (
    <table className="fi-wi-chart-assistive">
      <caption>Chart data</caption>
      <thead>
        <tr>
          <th scope="col">Label</th>
          {data.datasets.map((dataset, i) => (
            <th key={i} scope="col">
              {dataset.label ?? `Dataset ${i + 1}`}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {labels.map((label, row) => (
          <tr key={row}>
            <th scope="row">{label}</th>
            {data.datasets.map((dataset, i) => {
              const value = dataset.data[row];
              return (
                <td key={i}>
                  {value == null
                    ? ''
                    : typeof value === 'number'
                      ? value
                      : `(${value.x}, ${value.y})${value.r != null ? ` r=${value.r}` : ''}`}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ChartWidget(props: ChartWidgetProps) {
  const {
    type,
    data,
    options,
    heading,
    description,
    color = 'primary',
    maxHeight,
    isCollapsible = false,
    collapsed,
    defaultCollapsed,
    onCollapsedChange,
    filters,
    filterValue,
    onFilterChange,
    filterLabel = 'Filter',
    filtersForm,
    emptyState,
    assistiveContent,
    onDataPointClick,
    columnSpan = 1,
    ...widgetProps
  } = props;

  const filterNode =
    filtersForm ??
    (filters?.length ? (
      <InputSelect
        className="fi-wi-chart-filter"
        aria-label={filterLabel}
        value={filterValue ?? filters[0]?.value}
        onChange={(event) => onFilterChange?.(event.target.value)}
      >
        {filters.map((filter) => (
          <option key={filter.value} value={filter.value}>
            {filter.label}
          </option>
        ))}
      </InputSelect>
    ) : undefined);

  return (
    <Widget columnSpan={columnSpan} {...widgetProps}>
      <Section
        className="fi-wi-chart"
        heading={heading}
        description={description}
        afterHeader={filterNode}
        collapsible={isCollapsible}
        collapsed={collapsed}
        defaultCollapsed={defaultCollapsed}
        onCollapsedChange={onCollapsedChange}
      >
        {isChartEmpty(props) ? (
          <div className="fi-wi-chart-empty">
            <EmptyState
              contained={false}
              // TODO-VERIFY: default empty-state copy/icon not in spec.
              heading={emptyState?.heading ?? 'No data'}
              description={emptyState?.description}
              icon={emptyState?.icon ?? 'o-chart-bar'}
              footer={emptyState?.actions}
            />
          </div>
        ) : (
          <>
            <div
              className="fi-wi-chart-frame"
              style={maxHeight ? { maxHeight } : undefined}
            >
              <ChartSvg
                type={type}
                data={data}
                options={options}
                color={color}
                onDataPointClick={onDataPointClick}
              />
            </div>
            {assistiveContent ?? <AssistiveTable data={data} />}
          </>
        )}
      </Section>
    </Widget>
  );
}

/* Thin typed subclasses — each fixes getType() only (VERIFIED minimal). */

/** WIDGET-005 — type 'line'. */
export function LineChartWidget(props: TypedChartWidgetProps) {
  return <ChartWidget {...props} type="line" />;
}
/** WIDGET-006 — type 'bar' (horizontal via options.indexAxis='y'). */
export function BarChartWidget(props: TypedChartWidgetProps) {
  return <ChartWidget {...props} type="bar" />;
}
/** WIDGET-007 — type 'pie'. */
export function PieChartWidget(props: TypedChartWidgetProps) {
  return <ChartWidget {...props} type="pie" />;
}
/** WIDGET-008 — type 'doughnut'. */
export function DoughnutChartWidget(props: TypedChartWidgetProps) {
  return <ChartWidget {...props} type="doughnut" />;
}
/** WIDGET-009 — type 'polarArea'. */
export function PolarAreaChartWidget(props: TypedChartWidgetProps) {
  return <ChartWidget {...props} type="polarArea" />;
}
/** WIDGET-010 — type 'radar'. */
export function RadarChartWidget(props: TypedChartWidgetProps) {
  return <ChartWidget {...props} type="radar" />;
}
/** WIDGET-011 — type 'scatter'. */
export function ScatterChartWidget(props: TypedChartWidgetProps) {
  return <ChartWidget {...props} type="scatter" />;
}
/** WIDGET-012 — type 'bubble'. */
export function BubbleChartWidget(props: TypedChartWidgetProps) {
  return <ChartWidget {...props} type="bubble" />;
}
