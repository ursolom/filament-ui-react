/**
 * ViewEntry — INFO-009
 *
 * Pinned source:
 * - packages/infolists/src/Components/ViewEntry.php
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Entry shell (label/content) wrapping arbitrary custom view output.
 * - Zero dedicated CSS class in infolists package.
 * - React translation: render-prop / children / component slot inside EntryShell; no PHP view porting.
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only.
 */

import type { ComponentType, ReactNode } from 'react';
import { Callout } from '../primitives/Callout';
import { EntryShell } from './EntryShell';
import type { BaseEntryProps } from './types';

export interface ViewEntryRenderContext<T = unknown> {
  value: T;
  viewData: Record<string, unknown>;
}

export interface ViewEntryProps<T = unknown> extends BaseEntryProps {
  /** Entry state value passed to custom view */
  value?: T;
  /** Extra view data dictionary (mirrors viewData([...])) */
  viewData?: Record<string, unknown>;
  /** Render-prop escape hatch */
  render?: (ctx: ViewEntryRenderContext<T>) => ReactNode;
  /** Component escape hatch */
  component?: ComponentType<ViewEntryRenderContext<T>>;
  /** Direct JSX children escape hatch */
  children?: ReactNode;
}

export function ViewEntry<T = unknown>({
  value,
  viewData = {},
  render,
  component: CustomComponent,
  children,
  ...shellProps
}: ViewEntryProps<T>) {
  let content: ReactNode;

  if (children !== undefined) {
    content = children;
  } else if (render) {
    content = render({ value: value as T, viewData });
  } else if (CustomComponent) {
    content = <CustomComponent value={value as T} viewData={viewData} />;
  } else {
    content = (
      <Callout
        color="gray"
        icon="o-code-bracket-square"
        heading="Custom ViewEntry slot"
        description="Pass children, render, or component to display a custom read-only view (INFO-009)."
      />
    );
  }

  return <EntryShell {...shellProps}>{content}</EntryShell>;
}
