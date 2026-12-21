/**
 * Card — PRIM-008-001
 *
 * Source:
 * - packages/support/resources/views/components/card.blade.php (5 lines)
 * - packages/support/resources/views/components/section/index.blade.php
 * - packages/support/resources/css/components/section.css
 *
 * VERIFIED — SOURCE CONFIRMED:
 * - Legacy/simple alias rendering a headerless contained Section:
 *   rounded-xl bg-white shadow-sm ring-1 ring-gray-950/5 dark:bg-gray-900 dark:ring-white/10,
 *   content padding p-6 (24px).
 * - NO .fi-card class exists in Filament production CSS — none is invented here.
 * - Composes <Section contained> directly (zero forked markup or styles).
 *
 * Target: Production Filament 5.x (Amber/Zinc/Inter) + Demo overrides (Blue/Albert Sans).
 * Tokens only — zero hard-coded hex/px values.
 */

import type { HTMLAttributes, ReactNode } from 'react';
import { Section } from './Section';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Card body content */
  children: ReactNode;
}

export function Card({ className, children, ...rest }: CardProps) {
  return (
    <Section contained className={className} {...rest}>
      {children}
    </Section>
  );
}
