import { Component, type ReactNode } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { COMPONENT_DOCS } from '../src/docs/components-data';
import { COMPONENT_META } from '../src/docs/component-meta';
import { EXAMPLE_MANIFEST } from '../src/docs/examples/manifest';
import { PRIMITIVES_EXAMPLES } from '../src/docs/examples/primitives';
import { FORMS_EXAMPLES } from '../src/docs/examples/forms';
import { SCHEMAS_EXAMPLES } from '../src/docs/examples/schemas';
import { INFOLISTS_EXAMPLES } from '../src/docs/examples/infolists';
import { ACTIONS_EXAMPLES } from '../src/docs/examples/actions';
import { TABLES_EXAMPLES } from '../src/docs/examples/tables';
import { WIDGETS_EXAMPLES } from '../src/docs/examples/widgets';
import { NAVIGATION_EXAMPLES } from '../src/docs/examples/navigation';
import { NOTIFICATIONS_EXAMPLES } from '../src/docs/examples/notifications';
import { PANELS_EXAMPLES } from '../src/docs/examples/panels';
import type { ExampleRegistry } from '../src/docs/examples/types';

const REGISTRIES: Record<string, ExampleRegistry> = {
  primitives: PRIMITIVES_EXAMPLES,
  forms: FORMS_EXAMPLES,
  schemas: SCHEMAS_EXAMPLES,
  infolists: INFOLISTS_EXAMPLES,
  actions: ACTIONS_EXAMPLES,
  tables: TABLES_EXAMPLES,
  widgets: WIDGETS_EXAMPLES,
  navigation: NAVIGATION_EXAMPLES,
  notifications: NOTIFICATIONS_EXAMPLES,
  panels: PANELS_EXAMPLES,
};

class Boundary extends Component<
  { children: ReactNode; onError: (error: Error) => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    this.props.onError(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

describe('docs coverage', () => {
  it('has unique slugs and meta for every component', () => {
    const slugs = COMPONENT_DOCS.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const doc of COMPONENT_DOCS) {
      expect(COMPONENT_META[doc.slug], doc.slug).toBeDefined();
      expect(COMPONENT_META[doc.slug].description.length).toBeGreaterThan(20);
    }
  });

  it('manifest matches the example registries', () => {
    const registrySlugs = Object.values(REGISTRIES).flatMap((r) =>
      Object.keys(r),
    );
    expect(new Set(registrySlugs).size).toBe(registrySlugs.length);
    expect(Object.keys(EXAMPLE_MANIFEST).sort()).toEqual(
      [...registrySlugs].sort(),
    );
    // Only the internal helper + context fall back to generic preview.
    const generic = COMPONENT_DOCS.filter(
      (c) => !EXAMPLE_MANIFEST[c.slug],
    ).map((c) => c.slug);
    expect(generic.sort()).toEqual(['maybe-schema-col', 'schema-context']);
  });

  it('renders every curated example (and variants) without crashing', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const failures: string[] = [];
    for (const [category, registry] of Object.entries(REGISTRIES)) {
      for (const [slug, example] of Object.entries(registry)) {
        for (const [kind, Demo] of [
          ['demo', example.demo],
          ...(example.variants
            ? [['variants', example.variants.demo] as const]
            : []),
        ] as const) {
          let error: Error | null = null;
          const { unmount } = render(
            <Boundary onError={(e) => (error = e)}>
              <Demo />
            </Boundary>,
          );
          if (error) {
            failures.push(
              `${category}/${slug} (${kind}): ${(error as Error).message}`,
            );
          }
          unmount();
        }
      }
    }
    consoleError.mockRestore();
    expect(failures).toEqual([]);
  });
});
