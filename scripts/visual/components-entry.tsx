/**
 * Per-component visual fixture entry: renders the curated docs
 * example for every one of the 189 components (187 curated in
 * src/docs/examples/*, plus MaybeSchemaCol/SchemaContext which have
 * no curated example and get an honest minimal fixture here).
 * Driven by scripts/visual/component-matrix.mjs via
 * window.__renderComponent(slug); ?component=<slug> also works.
 */
import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../src/index.css';
import '../../src/icons';
import { COMPONENT_DOCS } from '../../src/docs/components-data';
import { ACTIONS_EXAMPLES } from '../../src/docs/examples/actions';
import { FORMS_EXAMPLES } from '../../src/docs/examples/forms';
import { INFOLISTS_EXAMPLES } from '../../src/docs/examples/infolists';
import { NAVIGATION_EXAMPLES } from '../../src/docs/examples/navigation';
import { NOTIFICATIONS_EXAMPLES } from '../../src/docs/examples/notifications';
import { PANELS_EXAMPLES } from '../../src/docs/examples/panels';
import { PRIMITIVES_EXAMPLES } from '../../src/docs/examples/primitives';
import { SCHEMAS_EXAMPLES } from '../../src/docs/examples/schemas';
import { TABLES_EXAMPLES } from '../../src/docs/examples/tables';
import { WIDGETS_EXAMPLES } from '../../src/docs/examples/widgets';
import { MaybeSchemaCol, SchemaContext, useSchema } from '../../src/components/schemas/schema';
import { NotificationProvider } from '../../src/components/notifications/NotificationProvider';

const REGISTRIES = [
  ACTIONS_EXAMPLES, FORMS_EXAMPLES, INFOLISTS_EXAMPLES, NAVIGATION_EXAMPLES,
  NOTIFICATIONS_EXAMPLES, PANELS_EXAMPLES, PRIMITIVES_EXAMPLES,
  SCHEMAS_EXAMPLES, TABLES_EXAMPLES, WIDGETS_EXAMPLES,
];
const EXAMPLES = Object.assign({}, ...REGISTRIES);

class Boundary extends Component<{ children: ReactNode }, { error: string | null }> {
  state = { error: null as string | null };
  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  render() {
    return this.state.error ? (
      <div data-fixture-error={this.state.error}>Fixture failed: {this.state.error}</div>
    ) : (
      this.props.children
    );
  }
}

function fixtureFor(slug: string): ReactNode {
  if (slug === 'maybe-schema-col') {
    return (
      <MaybeSchemaCol columnSpan={6}>
        <div>MaybeSchemaCol content</div>
      </MaybeSchemaCol>
    );
  }
  if (slug === 'schema-context') {
    function Probe() {
      const ctx = useSchema();
      return <div>SchemaContext bound={String(ctx.bound)} disabled={String(ctx.disabled)}</div>;
    }
    return (
      <SchemaContext.Consumer>{() => <Probe />}</SchemaContext.Consumer>
    );
  }
  const Demo = EXAMPLES[slug]?.demo;
  return Demo ? <Demo /> : <div data-fixture-error={`no example for ${slug}`}>No example</div>;
}

const root = createRoot(document.getElementById('root')!);
function renderComponent(slug: string) {
  const doc = COMPONENT_DOCS.find((d) => d.slug === slug);
  root.render(
    <main
      data-component={slug}
      data-category={doc?.category}
      style={{ padding: 24, maxWidth: 1100, background: 'var(--role-body-bg, #fff)' }}
    >
      <h1 style={{ fontSize: 16, marginBottom: 16 }}>
        {doc?.name ?? slug} ({slug})
      </h1>
      <NotificationProvider>
        <Boundary key={slug}>{fixtureFor(slug)}</Boundary>
      </NotificationProvider>
    </main>,
  );
}

declare global {
  interface Window {
    __renderComponent: (slug: string) => void;
    __componentSlugs: string[];
  }
}
window.__renderComponent = renderComponent;
window.__componentSlugs = COMPONENT_DOCS.map((d) => d.slug);
renderComponent(new URLSearchParams(location.search).get('component') ?? COMPONENT_DOCS[0].slug);
