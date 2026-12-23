'use client';

/**
 * Live examples for a component page — always multiple examples:
 *
 *   1. Basic example (curated demo, or the generic preview for the
 *      two internal helpers without one)
 *   2. Curated extra examples for major components (./more)
 *   3. Curated variants block where one exists
 *   4. Generated "Variants & feature toggles" (./generated)
 *   5. Generated "States & composition" (./generated)
 *
 * Only the category's example module and component barrel load, and
 * previews below the first mount lazily as they approach the
 * viewport, so a page with five live examples stays fast to read.
 */

import {
  Component,
  createElement,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import type { ComponentDoc } from '../components-data';
import type { DocProp } from '../component-meta';
import { CodeBlock } from '../CodeBlock';
import { DocsTabs } from '../ui-client';
import type { ExampleDef, ExampleRegistry } from './types';
import {
  GeneratedTiles,
  basePropsFor,
  generatedExamples,
  type ExampleTile,
} from './generated';

const CATEGORY_LOADERS: Record<string, () => Promise<ExampleRegistry>> = {
  primitives: () => import('./primitives').then((m) => m.PRIMITIVES_EXAMPLES),
  forms: () => import('./forms').then((m) => m.FORMS_EXAMPLES),
  schemas: () => import('./schemas').then((m) => m.SCHEMAS_EXAMPLES),
  infolists: () => import('./infolists').then((m) => m.INFOLISTS_EXAMPLES),
  actions: () => import('./actions').then((m) => m.ACTIONS_EXAMPLES),
  tables: () => import('./tables').then((m) => m.TABLES_EXAMPLES),
  widgets: () => import('./widgets').then((m) => m.WIDGETS_EXAMPLES),
  navigation: () => import('./navigation').then((m) => m.NAVIGATION_EXAMPLES),
  notifications: () =>
    import('./notifications').then((m) => m.NOTIFICATIONS_EXAMPLES),
  panels: () => import('./panels').then((m) => m.PANELS_EXAMPLES),
};

const BARREL_LOADERS: Record<
  string,
  () => Promise<Record<string, unknown>>
> = {
  primitives: () => import('../../components/primitives'),
  forms: () => import('../../components/forms'),
  schemas: () => import('../../components/schemas'),
  infolists: () => import('../../components/infolists'),
  actions: () => import('../../components/actions'),
  tables: () => import('../../components/tables'),
  widgets: () => import('../../components/widgets'),
  navigation: () => import('../../components/navigation'),
  notifications: () => import('../../components/notifications'),
  panels: () => import('../../components/panels'),
};

class PreviewErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function PreviewFrame({ children }: { children: ReactNode }) {
  return (
    <div className="docs-preview">
      <div className="docs-preview-inner">{children}</div>
    </div>
  );
}

/** Mount children only when the preview nears the viewport. */
function LazyPreview({
  eager,
  children,
}: {
  eager?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(Boolean(eager));
  useEffect(() => {
    if (visible || !ref.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);
  return (
    <div ref={ref}>
      {visible ? (
        children
      ) : (
        <PreviewFrame>
          <span className="docs-muted">Preview loads as you scroll…</span>
        </PreviewFrame>
      )}
    </div>
  );
}

interface ExampleCardData {
  id: string;
  title: string;
  description?: string;
  badge: string;
  code: string;
  preview: ReactNode;
}

function ExampleCard({
  card,
  eager,
}: {
  card: ExampleCardData;
  eager?: boolean;
}) {
  return (
    <section className="docs-example" id={card.id}>
      <div className="docs-example-head">
        <h3 className="docs-example-title">{card.title}</h3>
        <span className="docs-badge">{card.badge}</span>
      </div>
      {card.description ? (
        <p className="docs-example-description">{card.description}</p>
      ) : null}
      <DocsTabs labels={['Preview', 'Code']} ariaLabel={card.title}>
        <LazyPreview eager={eager}>
          <PreviewFrame>
            <PreviewErrorBoundary
              fallback={
                <div className="docs-preview-fallback">
                  This preview failed to render in isolation — the code
                  tab shows the real usage.
                </div>
              }
            >
              {card.preview}
            </PreviewErrorBoundary>
          </PreviewFrame>
        </LazyPreview>
        <CodeBlock code={card.code} title="example.tsx" />
      </DocsTabs>
    </section>
  );
}

export function ExampleSection({
  doc,
  props,
  usageCode,
  curated,
}: {
  doc: ComponentDoc;
  props: DocProp[];
  usageCode: string;
  curated: boolean;
}) {
  const [example, setExample] = useState<ExampleDef | null>(null);
  const [more, setMore] = useState<ExampleDef['more']>(undefined);
  const [component, setComponent] = useState<ComponentType<
    Record<string, unknown>
  > | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const jobs: Promise<unknown>[] = [
      BARREL_LOADERS[doc.category]?.()
        .then((mod) => {
          if (cancelled) return;
          const candidate = mod[doc.name];
          if (
            typeof candidate === 'function' ||
            typeof candidate === 'object'
          ) {
            setComponent(
              () => candidate as ComponentType<Record<string, unknown>>,
            );
          }
        })
        .catch(() => {}),
    ];
    if (curated) {
      jobs.push(
        CATEGORY_LOADERS[doc.category]?.()
          .then((registry) => {
            if (!cancelled) setExample(registry[doc.slug] ?? null);
          })
          .catch(() => {}),
        import('./more')
          .then((mod) => {
            if (!cancelled) setMore(mod.MORE_EXAMPLES[doc.slug]);
          })
          .catch(() => {}),
      );
    }
    Promise.all(jobs).finally(() => {
      if (!cancelled) setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [doc.category, doc.slug, doc.name, curated]);

  if (!loaded) {
    return (
      <PreviewFrame>
        <span className="docs-muted">Loading examples…</span>
      </PreviewFrame>
    );
  }

  const cards: ExampleCardData[] = [];

  if (example) {
    const Demo = example.demo;
    cards.push({
      id: 'example-basic',
      title: 'Basic example',
      badge: 'Live example',
      code: example.code,
      preview: <Demo />,
    });
  } else if (component) {
    cards.push({
      id: 'example-basic',
      title: 'Basic example',
      description: `Generic preview: the actual ${doc.name} component rendered with sensible base props.`,
      badge: 'Generic preview',
      code: usageCode,
      preview: createElement(component, basePropsFor(doc, props)),
    });
  }

  for (const extra of [...(example?.more ?? []), ...(more ?? [])].slice(0, 2)) {
    const Demo = extra.demo;
    cards.push({
      id: `example-${extra.id}`,
      title: extra.title,
      description: extra.description,
      badge: 'Live example',
      code: extra.code,
      preview: <Demo />,
    });
  }

  if (example?.variants) {
    const Variants = example.variants.demo;
    cards.push({
      id: 'example-curated-variants',
      title: 'Variants',
      badge: 'Live example',
      code: example.variants.code,
      preview: <Variants />,
    });
  }

  if (component && !example?.variants) {
    for (const generated of generatedExamples(doc, props).filter((g) => g.id === 'variants')) {
      cards.push({
        id:
          generated.id === 'variants' ? 'variants' : `example-${generated.id}`,
        title: generated.title,
        description: generated.description,
        badge: 'Generated from props',
        code: generated.code,
        preview: (
          <GeneratedTiles
            component={component}
            doc={doc}
            props={props}
            tiles={generated.tiles}
            wrapTile={(tile: ExampleTile, node: ReactNode) => (
              <figure className="docs-example-tile" key={tile.label}>
                <figcaption className="docs-example-tile-label">
                  <code>{tile.label}</code>
                </figcaption>
                <div className="docs-example-tile-body">
                  <PreviewErrorBoundary
                    fallback={
                      <span className="docs-muted">
                        Needs host context to render — see the code tab.
                      </span>
                    }
                  >
                    {node}
                  </PreviewErrorBoundary>
                </div>
              </figure>
            )}
          />
        ),
      });
    }
  }

  return (
    <div className="docs-examples">
      {cards.map((card, index) => (
        <ExampleCard key={card.id} card={card} eager={index === 0} />
      ))}
    </div>
  );
}
