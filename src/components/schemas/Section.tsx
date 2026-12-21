/**
 * Section — SCHEMA-006-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/Section.php (519 lines)
 * - packages/schemas/resources/css/components/section.css (24 lines)
 * - packages/support/resources/css/components/section.css (234 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Composes primitive Section (PRIM-026-001) directly — zero duplicated chrome CSS.
 * - Wrapper .fi-sc-section (flex flex-col gap-2); optional label row (.fi-sc-section-label-ctn);
 *   content slot wrapper .fi-sc-section-content-slot { display: contents }.
 * - Header/footer actions slot cleanly into afterHeader / footer.
 * - Auto-nests heading levels via schema headingLevel context.
 *
 * UNVERIFIED / TODO-VERIFY:
 * - Exact label-mode rendering conditions (§13).
 * - Exact heading-level arithmetic (INFERRED per SCHEMA-OVERVIEW §2).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { useMemo, type ReactNode } from 'react';
import type { FilamentIconSize } from '../../tokens/icons';
import type { FilamentColor } from '../primitives/colors';
import type { IconName } from '../primitives/Icon';
import { Section as PrimitiveSection } from '../primitives/Section';
import { resolveGridProps } from './gridUtils';
import {
  MaybeSchemaCol,
  resolveDisabled,
  resolveVisibility,
  SchemaContext,
  useSchema,
  useSchemaHeadingLevel,
} from './schema';
import type { ColumnsConfig, SchemaComponentBaseProps } from './types';

export interface SchemaSectionProps extends SchemaComponentBaseProps {
  /** Field-like outer label row (.fi-sc-section-label-ctn) */
  label?: ReactNode;
  heading?: ReactNode;
  headingAs?: 'h1' | 'h2' | 'h3' | 'h4';
  description?: ReactNode;
  icon?: IconName;
  iconColor?: FilamentColor;
  iconSize?: FilamentIconSize;
  /** Actions rendered in header end slot */
  headerActions?: ReactNode;
  /** Actions rendered in section footer slot */
  footerActions?: ReactNode;
  /** 1:2 side-by-side header/content layout at md+ */
  aside?: boolean;
  /** Reduced padding & rounded-lg radius */
  compact?: boolean;
  /** Divides direct children with hairline borders */
  divided?: boolean;
  /** Muted secondary surface gray-50 / dark white/5 */
  secondary?: boolean;
  /** Card chrome (default true) */
  contained?: boolean;
  /** Enables expand/collapse toggle */
  collapsible?: boolean;
  /** Controlled collapsed state */
  collapsed?: boolean;
  /** Initial uncontrolled collapsed state */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  persistCollapsed?: boolean;
  persistId?: string;
  /** Flips aside content before header at md+ (alias: formBefore) */
  contentBefore?: boolean;
  formBefore?: boolean;
  /** Child schema grid columns (optional; if set renders .fi-grid) */
  columns?: ColumnsConfig;
  /** Enable schema gap (default true) */
  gap?: boolean;
  /** Dense gap 12px instead of 24px */
  dense?: boolean;
  /** Optional singular relationship name (maps to nested statePath segment) */
  relationship?: string;
}

export function Section({
  id,
  className = '',
  label,
  heading,
  headingAs,
  description,
  icon,
  iconColor,
  iconSize,
  headerActions,
  footerActions,
  aside = false,
  compact = false,
  divided = false,
  secondary = false,
  contained = true,
  collapsible = false,
  collapsed,
  defaultCollapsed,
  onCollapsedChange,
  persistCollapsed,
  persistId,
  contentBefore,
  formBefore,
  columns,
  gap = true,
  dense = false,
  relationship,
  statePath,
  hidden,
  visible,
  hiddenOn,
  visibleOn,
  disabled,
  disabledOn,
  columnSpan,
  columnSpanFull,
  columnStart,
  columnOrder,
  maxWidth,
  growable,
  liberatedFromContainerGrid,
  children,
}: SchemaSectionProps) {
  const parent = useSchema();
  const autoHeadingAs = useSchemaHeadingLevel();

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities: parent.utilities,
  });

  const isDisabled = resolveDisabled({
    disabled,
    disabledOn,
    parentDisabled: parent.disabled,
    utilities: parent.utilities,
  });

  const pathSegment = statePath ?? relationship;
  const nextStatePath = pathSegment
    ? parent.statePath
      ? `${parent.statePath}.${pathSegment}`
      : pathSegment
    : parent.statePath;

  // INFERRED heading-level auto-nesting (clamped by useSchemaHeadingLevel)
  const nextHeadingLevel = heading ? Math.min(6, parent.headingLevel + 1) : parent.headingLevel;

  const childContext = useMemo(
    () => ({
      ...parent,
      statePath: nextStatePath,
      disabled: isDisabled,
      columns: columns ?? parent.columns,
      gap,
      dense,
      headingLevel: nextHeadingLevel,
    }),
    [parent, nextStatePath, isDisabled, columns, gap, dense, nextHeadingLevel]
  );

  if (!isVisible) {
    return null;
  }

  const resolvedContentBefore = contentBefore ?? formBefore ?? false;
  const gridConfig = columns !== undefined ? resolveGridProps(columns, 1) : null;

  const innerContentClasses = [
    'fi-sc',
    gap ? 'fi-sc-has-gap' : '',
    dense ? 'fi-sc-dense' : '',
    gridConfig ? `fi-grid ${gridConfig.className}` : 'flex flex-col',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <MaybeSchemaCol
      columnSpan={columnSpan}
      columnSpanFull={columnSpanFull}
      columnStart={columnStart}
      columnOrder={columnOrder}
      maxWidth={maxWidth}
      growable={growable}
      liberatedFromContainerGrid={liberatedFromContainerGrid}
    >
      <div className={`fi-sc-section ${className}`.trim()}>
        {label !== undefined && (
          <div className="fi-sc-section-label-ctn">
            <span className="fi-sc-section-label">{label}</span>
          </div>
        )}

        <PrimitiveSection
          id={id}
          heading={heading}
          headingAs={headingAs ?? autoHeadingAs}
          description={description}
          icon={icon}
          iconColor={iconColor}
          iconSize={iconSize}
          afterHeader={headerActions}
          footer={footerActions}
          aside={aside}
          compact={compact}
          divided={divided}
          secondary={secondary}
          contained={contained}
          collapsible={collapsible}
          collapsed={collapsed}
          defaultCollapsed={defaultCollapsed}
          onCollapsedChange={onCollapsedChange}
          persistCollapsed={persistCollapsed}
          persistId={persistId}
          contentBefore={resolvedContentBefore}
        >
          <div className="fi-sc-section-content-slot">
            {gridConfig ? (
              <div className="fi-grid-ctn">
                <div className={innerContentClasses} style={gridConfig.style}>
                  <SchemaContext.Provider value={childContext}>
                    {children}
                  </SchemaContext.Provider>
                </div>
              </div>
            ) : (
              <div className={innerContentClasses}>
                <SchemaContext.Provider value={childContext}>
                  {children}
                </SchemaContext.Provider>
              </div>
            )}
          </div>
        </PrimitiveSection>
      </div>
    </MaybeSchemaCol>
  );
}
