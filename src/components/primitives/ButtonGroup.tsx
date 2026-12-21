/**
 * ButtonGroup — PRIM-006-001
 *
 * Source:
 * - packages/support/resources/views/components/button/group.blade.php
 * - packages/support/resources/css/components/button.css
 *
 * Pure CSS segmented container for adjacent Button primitives.
 * Outer 8px radius, shared ring/shadow-sm, square inner corners, 1px hairline dividers.
 */

import type { ReactNode } from 'react';

export interface ButtonGroupProps {
  className?: string;
  children: ReactNode;
}

export function ButtonGroup({ className = '', children }: ButtonGroupProps) {
  return (
    <div className={`fi-btn-group ${className}`.trim()} role="group">
      {children}
    </div>
  );
}
