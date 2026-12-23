import type { ComponentType } from 'react';

/**
 * One live documentation example. `code` is the copyable source that
 * matches the rendered demo (adapted from the former gallery pages,
 * which were deleted in favour of these per-component examples).
 *
 * Every component page shows multiple examples: the curated basic
 * example below, any curated `more` examples (depth for major
 * components), the legacy `variants` block where one exists, plus
 * generated variants/states examples derived from the real props
 * (see ./generated). No page is a single-example page.
 */
export interface ExtraExample {
  id: string;
  title: string;
  description: string;
  demo: ComponentType;
  code: string;
}

export interface ExampleDef {
  demo: ComponentType;
  code: string;
  variants?: { demo: ComponentType; code: string };
  more?: ExtraExample[];
}

export const ex = (
  demo: ComponentType,
  code: string,
  variants?: { demo: ComponentType; code: string },
  more?: ExtraExample[],
): ExampleDef => ({ demo, code, variants, more });

export type ExampleRegistry = Record<string, ExampleDef>;
