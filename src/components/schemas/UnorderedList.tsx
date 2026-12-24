/**
 * UnorderedList — SCHEMA-018-001
 *
 * Pinned source:
 * - packages/schemas/src/Components/UnorderedList.php (94 lines)
 * - packages/schemas/resources/css/components/unordered-list.css (15 lines)
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - ms-3 list-disc text-sm (12px start margin, disc markers).
 * - Sizes: xs (text-xs), sm (text-sm default), md (text-base), lg (text-lg).
 *
 * Verified against pinned 5a081a5:
 * - Verified (UnorderedList.php): <ul class=fi-sc-unordered-list fi-size-*> with bare <li> per child (wire:key/x-data only).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import { Children, Fragment, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import { MaybeSchemaCol, resolveVisibility, useSchema } from './schema';
import type { TextSize } from './Text';
import type { SchemaComponentBaseProps } from './types';

export interface SchemaUnorderedListProps extends SchemaComponentBaseProps {
  /** Text size scale for list items (default 'sm') */
  size?: TextSize;
}

function flattenChildren(node: ReactNode): ReactNode[] {
  const result: ReactNode[] = [];
  Children.forEach(node, (child) => {
    if (child === null || child === undefined || typeof child === 'boolean') {
      return;
    }
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
      result.push(...flattenChildren(child.props.children));
      return;
    }
    result.push(child);
  });
  return result;
}

export function UnorderedList({
  id,
  className = '',
  size = 'sm',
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
  children,
}: SchemaUnorderedListProps) {
  const { utilities } = useSchema();

  const isVisible = resolveVisibility({
    hidden,
    visible,
    hiddenOn,
    visibleOn,
    utilities,
  });

  if (!isVisible) {
    return null;
  }

  const items = flattenChildren(children);
  if (items.length === 0) {
    return null;
  }

  const classes = ['fi-sc-unordered-list', `fi-size-${size}`, className]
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
      <ul id={id} className={classes}>
        {items.map((item, idx) => {
          const key =
            isValidElement(item) && item.key !== null ? item.key : idx;
          // Consumers may pass bare <li> children (the pinned Blade
          // renders one <li> per child); wrapping those again nests
          // <li> in <li>, which the HTML parser hoists on hydration
          // and React then mismatches. Render them as-is.
          if (isValidElement(item) && item.type === 'li') {
            return cloneElement(item as ReactElement, { key });
          }
          return <li key={key}>{item}</li>;
        })}
      </ul>
    </MaybeSchemaCol>
  );
}
