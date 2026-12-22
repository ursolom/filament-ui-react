'use client';

/**
 * Live example section for a component page: Preview/Code tabs (and
 * a Variants block when the former gallery had variants), loading
 * only the example module for the component's category.
 *
 * Components without a curated example get the generic preview: the
 * actual component rendered with sensible props derived from its
 * real prop names, labelled as generic, with an error-boundary
 * fallback that says so honestly instead of faking a preview.
 */

import {
  Component,
  Suspense,
  createElement,
  lazy,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { CodeBlock } from '../CodeBlock';
import { DocsTabs } from '../ui-client';
import type { ExampleDef, ExampleRegistry } from './types';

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

function ExampleTabs({ example }: { example: ExampleDef }) {
  const Demo = example.demo;
  return (
    <>
      <DocsTabs labels={['Preview', 'Code']} ariaLabel="Example">
        <PreviewFrame>
          <PreviewErrorBoundary
            fallback={
              <div className="docs-preview-fallback">
                This preview failed to render in isolation — the code tab
                shows the real usage.
              </div>
            }
          >
            <Demo />
          </PreviewErrorBoundary>
        </PreviewFrame>
        <CodeBlock code={example.code} title="example.tsx" />
      </DocsTabs>
      {example.variants ? (
        <>
          <h2 id="variants">Variants</h2>
          <DocsTabs labels={['Preview', 'Code']} ariaLabel="Variants">
            <PreviewFrame>
              <PreviewErrorBoundary
                fallback={
                  <div className="docs-preview-fallback">
                    The variants preview failed to render in isolation.
                  </div>
                }
              >
                {createElement(example.variants.demo)}
              </PreviewErrorBoundary>
            </PreviewFrame>
            <CodeBlock code={example.variants.code} title="variants.tsx" />
          </DocsTabs>
        </>
      ) : null}
    </>
  );
}

/** Sensible values for generic previews, keyed by real prop name. */
function genericProps(
  name: string,
  propNames: string[],
): Record<string, unknown> {
  const values: Record<string, unknown> = {
    label: name,
    heading: name,
    title: name,
    name: 'example',
    content: 'Example content',
    description: 'Example description.',
    children: 'Example content',
    value: 'Example',
    checked: true,
    open: false,
    items: [],
    records: [],
    columns: [],
    options: [{ value: 'one', label: 'One' }],
    stats: [{ label: 'Revenue', value: '$48,210' }],
    data: { labels: ['A', 'B'], datasets: [{ data: [3, 7] }] },
    src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#2563eb"/></svg>'),
    alt: 'Example image',
    icon: 'o-home',
    href: '#example',
    placeholder: 'Example',
    onChange: () => {},
    onClose: () => {},
    onClick: () => {},
    onSubmit: () => {},
  };
  const props: Record<string, unknown> = {};
  for (const prop of propNames) {
    if (prop in values) props[prop] = values[prop];
  }
  if (!('children' in props) && propNames.includes('children')) {
    props.children = 'Example content';
  }
  return props;
}

function GenericPreview({
  category,
  name,
  propNames,
  usageCode,
}: {
  category: string;
  name: string;
  propNames: string[];
  usageCode: string;
}) {
  const [component, setComponent] = useState<ComponentType<
    Record<string, unknown>
  > | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    BARREL_LOADERS[category]?.()
      .then((mod) => {
        if (cancelled) return;
        const candidate = mod[name];
        if (typeof candidate === 'function' || typeof candidate === 'object') {
          setComponent(() => candidate as ComponentType<Record<string, unknown>>);
        } else {
          setFailed(true);
        }
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [category, name]);

  const fallback = (
    <div className="docs-preview-fallback">
      {name} needs host data or configuration to render meaningfully, so
      there is no honest isolated preview for it yet. The usage below is
      the real API — see the props table for what it expects.
    </div>
  );

  return (
    <>
      <DocsTabs labels={['Preview', 'Code']} ariaLabel="Example">
        <PreviewFrame>
          {failed ? (
            fallback
          ) : component ? (
            <PreviewErrorBoundary fallback={fallback}>
              {createElement(component, genericProps(name, propNames))}
            </PreviewErrorBoundary>
          ) : (
            <span className="docs-muted">Loading preview…</span>
          )}
        </PreviewFrame>
        <CodeBlock code={usageCode} title="example.tsx" />
      </DocsTabs>
      <p className="docs-preview-note">
        Generic preview: the actual {name} component rendered with sensible
        default props. A curated example has not been written for it yet.
      </p>
    </>
  );
}

export function ExampleSection({
  category,
  slug,
  name,
  propNames,
  usageCode,
  curated,
}: {
  category: string;
  slug: string;
  name: string;
  propNames: string[];
  usageCode: string;
  curated: boolean;
}) {
  const [example, setExample] = useState<ExampleDef | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!curated) return;
    let cancelled = false;
    CATEGORY_LOADERS[category]?.()
      .then((registry) => {
        if (cancelled) return;
        setExample(registry[slug] ?? null);
        setLoaded(true);
      })
      .catch(() => !cancelled && setLoaded(true));
    return () => {
      cancelled = true;
    };
  }, [category, slug, curated]);

  if (!curated || (loaded && !example)) {
    return (
      <GenericPreview
        category={category}
        name={name}
        propNames={propNames}
        usageCode={usageCode}
      />
    );
  }
  if (!example) {
    return (
      <PreviewFrame>
        <span className="docs-muted">Loading preview…</span>
      </PreviewFrame>
    );
  }
  return (
    <Suspense
      fallback={
        <PreviewFrame>
          <span className="docs-muted">Loading preview…</span>
        </PreviewFrame>
      }
    >
      <ExampleTabs example={example} />
    </Suspense>
  );
}

// Referenced so tree-shaking keeps the lazy helper type available for
// future per-example splitting; category modules are the split unit.
void lazy;
