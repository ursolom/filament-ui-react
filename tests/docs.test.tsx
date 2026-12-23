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
import { MORE_EXAMPLES } from '../src/docs/examples/more';
import {
  GeneratedTiles,
  generatedExamples,
} from '../src/docs/examples/generated';
import { featureMatrix, featureSummary } from '../src/docs/features';
import {
  CATEGORY_ORDER,
  CATEGORY_SUBGROUPS,
  DOC_ORDER,
  NAV_SECTIONS_AFTER,
  NAV_SECTIONS_BEFORE,
  ORDERED_COMPONENTS,
  subgroupsInCategory,
} from '../src/docs/nav';
import * as primitivesBarrel from '../src/components/primitives';
import * as formsBarrel from '../src/components/forms';
import * as schemasBarrel from '../src/components/schemas';
import * as infolistsBarrel from '../src/components/infolists';
import * as actionsBarrel from '../src/components/actions';
import * as tablesBarrel from '../src/components/tables';
import * as widgetsBarrel from '../src/components/widgets';
import * as navigationBarrel from '../src/components/navigation';
import * as notificationsBarrel from '../src/components/notifications';
import * as panelsBarrel from '../src/components/panels';
import type { ComponentType } from 'react';

const BARRELS: Record<string, Record<string, unknown>> = {
  primitives: primitivesBarrel,
  forms: formsBarrel,
  schemas: schemasBarrel,
  infolists: infolistsBarrel,
  actions: actionsBarrel,
  tables: tablesBarrel,
  widgets: widgetsBarrel,
  navigation: navigationBarrel,
  notifications: notificationsBarrel,
  panels: panelsBarrel,
} as Record<string, Record<string, unknown>>;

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

  it('navigation hierarchy covers every component exactly once', () => {
    const subgroupSlugs = CATEGORY_ORDER.flatMap((category) =>
      (CATEGORY_SUBGROUPS[category] ?? []).flatMap((g) => g.slugs),
    );
    expect(subgroupSlugs.sort()).toEqual(
      COMPONENT_DOCS.map((c) => c.slug).sort(),
    );
    expect(ORDERED_COMPONENTS).toHaveLength(185);
    expect(new Set(ORDERED_COMPONENTS.map((c) => c.slug)).size).toBe(185);
    for (const category of CATEGORY_ORDER) {
      const grouped = subgroupsInCategory(category).flatMap((g) => g.items);
      expect(grouped.length, category).toBe(
        COMPONENT_DOCS.filter((c) => c.category === category).length,
      );
      // No flat dump: large categories are split into subgroups.
      if (grouped.length > 12) {
        expect(subgroupsInCategory(category).length, category).toBeGreaterThan(2);
      }
    }
    // Sidebar order: getting started, components, backend, concepts.
    expect(NAV_SECTIONS_BEFORE.map((s) => s.id)).toEqual(['getting-started']);
    expect(NAV_SECTIONS_AFTER.map((s) => s.id)).toEqual([
      'backend',
      'concepts',
      'resources',
    ]);
    const hrefs = DOC_ORDER.map((p) => p.href);
    expect(hrefs.indexOf('/docs/components/button')).toBeLessThan(
      hrefs.indexOf('/docs/backend-adapters'),
    );
    expect(hrefs).toContain('/docs/components/file-upload');
  });

  it('feature matrix lists every prop grouped, with variants', () => {
    for (const doc of COMPONENT_DOCS) {
      const meta = COMPONENT_META[doc.slug];
      const groups = featureMatrix(doc, meta, '');
      const rows = groups.flatMap((g) => g.rows);
      const propRows = rows.filter((r) => r.kind !== 'contract');
      expect(propRows.map((r) => r.name).sort(), doc.slug).toEqual(
        meta.props.map((p) => p.name).sort(),
      );
      const summary = featureSummary(groups);
      expect(summary.total, doc.slug).toBe(rows.length);
      for (const row of rows) {
        if (row.kind === 'variant') {
          expect(row.variants.length, `${doc.slug}:${row.name}`).toBeGreaterThanOrEqual(2);
        }
      }
    }
    const upload = featureMatrix(
      COMPONENT_DOCS.find((c) => c.slug === 'file-upload')!,
      COMPONENT_META['file-upload'],
      'resumable chunkSize',
    );
    const uploadNames = upload.flatMap((g) => g.rows.map((r) => r.name));
    expect(uploadNames.join(' ')).toContain('resumable');
    expect(uploadNames.join(' ')).toContain('chunkSize');
    expect(uploadNames.join(' ')).toContain('pause / resume');
    expect(uploadNames.join(' ')).toContain('init/chunk/status/complete/abort');
  });

  it('every component page has multiple examples', () => {
    for (const doc of COMPONENT_DOCS) {
      const generated = generatedExamples(doc, COMPONENT_META[doc.slug].props);
      expect(generated, doc.slug).toHaveLength(2);
      for (const example of generated) {
        expect(example.tiles.length, `${doc.slug}:${example.id}`).toBeGreaterThanOrEqual(2);
        expect(example.code).toContain(doc.name);
        expect(example.code).not.toContain('${');
      }
      const total =
        1 +
        (EXAMPLE_MANIFEST[doc.slug]?.more.length ?? 0) +
        (EXAMPLE_MANIFEST[doc.slug]?.variants ? 1 : 0) +
        generated.length;
      expect(total, doc.slug).toBeGreaterThanOrEqual(3);
    }
    // Manifest mirrors the curated extra examples registry.
    for (const [slug, extras] of Object.entries(MORE_EXAMPLES)) {
      expect(
        EXAMPLE_MANIFEST[slug]?.more.map((m) => m.id),
        slug,
      ).toEqual(extras.map((e) => e.id));
    }
    expect(MORE_EXAMPLES['file-upload']).toHaveLength(3);
  });

  it('renders every curated extra example without crashing', () => {
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});
    const failures: string[] = [];
    for (const [slug, extras] of Object.entries(MORE_EXAMPLES)) {
      for (const extra of extras) {
        let error: Error | null = null;
        const Demo = extra.demo;
        const { unmount } = render(
          <Boundary onError={(e) => (error = e)}>
            <Demo />
          </Boundary>,
        );
        if (error) {
          failures.push(`${slug}/${extra.id}: ${(error as Error).message}`);
        }
        unmount();
      }
    }
    consoleError.mockRestore();
    expect(failures).toEqual([]);
  });
});

describe('generated example tiles render the real component', () => {
  for (const category of CATEGORY_ORDER) {
    it(`renders variants + states tiles for ${category}`, () => {
      const consoleError = vi
        .spyOn(console, 'error')
        .mockImplementation(() => {});
      const failures: string[] = [];
      for (const doc of COMPONENT_DOCS.filter((c) => c.category === category)) {
        const Component = BARRELS[category][doc.name] as ComponentType<
          Record<string, unknown>
        >;
        expect(Component, doc.slug).toBeDefined();
        for (const example of generatedExamples(
          doc,
          COMPONENT_META[doc.slug].props,
        )) {
          let error: Error | null = null;
          const { unmount } = render(
            <Boundary onError={(e) => (error = e)}>
              <GeneratedTiles
                component={Component}
                doc={doc}
                props={COMPONENT_META[doc.slug].props}
                tiles={example.tiles}
                wrapTile={(tile, node) => <div key={tile.label}>{node}</div>}
              />
            </Boundary>,
          );
          if (error) {
            failures.push(
              `${doc.slug}/${example.id}: ${(error as Error).message}`,
            );
          }
          unmount();
        }
      }
      consoleError.mockRestore();
      expect(failures).toEqual([]);
    });
  }
});
