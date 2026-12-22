import type { ComponentType } from 'react';

/**
 * One live documentation example. `code` is the copyable source that
 * matches the rendered demo (adapted from the former gallery pages,
 * which were deleted in favour of these per-component examples).
 */
export interface ExampleDef {
  demo: ComponentType;
  code: string;
  variants?: { demo: ComponentType; code: string };
}

export const ex = (
  demo: ComponentType,
  code: string,
  variants?: { demo: ComponentType; code: string },
): ExampleDef => ({ demo, code, variants });

export type ExampleRegistry = Record<string, ExampleDef>;
