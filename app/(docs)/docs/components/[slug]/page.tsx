import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { COMPONENT_DOCS } from '../../../../../src/docs/components-data';
import { COMPONENT_META } from '../../../../../src/docs/component-meta';
import { EXAMPLE_MANIFEST } from '../../../../../src/docs/examples/manifest';
import { ExampleSection } from '../../../../../src/docs/examples';
import { generatedExamples } from '../../../../../src/docs/examples/generated';
import { featureMatrix, featureSummary } from '../../../../../src/docs/features';
import { CodeBlock } from '../../../../../src/docs/CodeBlock';
import {
  InstallSection,
  PrevNext,
  usageCode,
} from '../../../../../src/docs/page-parts';
import {
  CopyForAiButton,
  DocsToc,
  FeatureMatrix,
} from '../../../../../src/docs/ui-client';
import { CATEGORY_LABELS, subgroupsInCategory } from '../../../../../src/docs/nav';
import { integrationSections } from '../../../../../src/docs/integration';

export const revalidate = 3600;

export function generateStaticParams() {
  return COMPONENT_DOCS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = COMPONENT_DOCS.find((c) => c.slug === slug);
  if (!doc) return {};
  return {
    title: doc.name,
    description: COMPONENT_META[doc.slug]?.description,
  };
}

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = COMPONENT_DOCS.find((c) => c.slug === slug);
  if (!doc) notFound();

  const meta = COMPONENT_META[doc.slug];
  const example = EXAMPLE_MANIFEST[doc.slug];
  const curated = Boolean(example);
  const usage = usageCode(doc.name, doc.category, meta);
  const integration = integrationSections(doc, meta);
  const generated = generatedExamples(doc, meta?.props ?? []);

  // Feature matrix: every prop, grouped, with the props exercised
  // by this page's examples (curated demos, generated examples,
  // usage and integration code) marked.
  const exampleCode = [
    usage,
    ...(example?.usedProps ?? []),
    ...generated.map((g) => g.code),
    ...integration.flatMap((section) =>
      section.code.map((block) => block.code),
    ),
  ].join('\n');
  const matrix = featureMatrix(doc, meta, exampleCode);
  const summary = featureSummary(matrix);

  const exampleCount =
    1 +
    (example?.more.length ?? 0) +
    (example?.variants ? 1 : 0) +
    generated.length;

  const subgroup = subgroupsInCategory(doc.category).find((group) =>
    group.items.some((item) => item.slug === doc.slug),
  );

  const toc = [
    { id: 'examples', label: 'Examples' },
    ...(example?.more ?? []).map((extra) => ({
      id: `example-${extra.id}`,
      label: extra.title,
      level: 3 as const,
    })),
    { id: 'variants', label: 'Variants & toggles', level: 3 as const },
    { id: 'example-states', label: 'States & composition', level: 3 as const },
    { id: 'installation', label: 'Installation' },
    { id: 'usage', label: 'Usage' },
    ...integration.map((section) => ({
      id: section.id,
      label: section.title,
    })),
    { id: 'features', label: 'Feature matrix' },
    { id: 'accessibility', label: 'Accessibility' },
  ];

  const glance: { value: number; label: string }[] = [
    { value: exampleCount, label: 'live examples' },
    { value: summary.total, label: 'features / props' },
    { value: summary.variantValues, label: 'variant values' },
    { value: summary.toggles, label: 'feature toggles' },
    { value: summary.callbacks, label: 'callbacks' },
    { value: summary.inExamples, label: 'shown in examples' },
  ];

  return (
    <div className="docs-page docs-page-component">
      <article className="docs-article">
        <p className="docs-eyebrow">
          <Link href="/docs/components">Components</Link>
          <span aria-hidden="true"> / </span>
          <Link href={`/docs/components#${doc.category}`}>
            {CATEGORY_LABELS[doc.category] ?? doc.category}
          </Link>
          {subgroup ? (
            <>
              <span aria-hidden="true"> / </span>
              <span>{subgroup.label}</span>
            </>
          ) : null}
        </p>
        <h1 className="docs-title">{doc.name}</h1>
        <p className="docs-lede">{meta?.description}</p>
        <div className="docs-badges">
          <span className="docs-badge">
            {CATEGORY_LABELS[doc.category] ?? doc.category}
          </span>
          <span className="docs-badge">{exampleCount} live examples</span>
          {meta?.propsSource === 'extracted' ? (
            <span className="docs-badge">{summary.total} features</span>
          ) : null}
          {meta?.source ? (
            <span className="docs-badge">
              <code>{meta.source}</code>
            </span>
          ) : null}
          <CopyForAiButton slug={doc.slug} />
          <a className="docs-badge docs-badge-link" href={`/ai/${doc.slug}.md`}>
            Markdown for AI
          </a>
        </div>

        <dl className="docs-glance" aria-label={`${doc.name} at a glance`}>
          {glance.map((item) => (
            <div key={item.label} className="docs-glance-item">
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
        {matrix.length ? (
          <p className="docs-glance-groups">
            Feature areas:{' '}
            {matrix.map((group, index) => (
              <span key={group.id}>
                {index > 0 ? ' · ' : ''}
                <a href="#features">
                  {group.label} ({group.rows.length})
                </a>
              </span>
            ))}
          </p>
        ) : null}

        <h2 id="examples">Examples</h2>
        <p>
          {exampleCount} live examples: the basic usage
          {example?.more.length
            ? ', curated depth examples for the major features,'
            : ''}{' '}
          every variant value and feature toggle rendered live, and the
          interaction states — each with copyable code.
        </p>
        <ExampleSection
          doc={doc}
          props={meta?.props ?? []}
          usageCode={usage}
          curated={curated}
        />

        <h2 id="installation">Installation</h2>
        <InstallSection
          importLine={`import { ${doc.name} } from 'filament-ui-react/components/${doc.category}/${doc.slug}';`}
          cliName={doc.slug}
        />
        <p>
          Styles ship with the package — import the tokens and component
          sheets once, as shown in{' '}
          <Link href="/docs/installation">Installation</Link>.
        </p>

        <h2 id="usage">Usage</h2>
        <CodeBlock code={usage} title="usage.tsx" />
        <p>
          The example code tabs above show fuller, working examples with
          state wired up; the sections below cover state management,
          API data and backend integration for {doc.name}.
        </p>

        {integration.map((section) => (
          <section key={section.id}>
            <h2 id={section.id}>{section.title}</h2>
            {section.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))}
            {section.code.map((block) => (
              <CodeBlock
                key={block.title}
                code={block.code}
                title={block.title}
              />
            ))}
            {section.bullets?.length ? (
              <ul>
                {section.bullets.map((bullet) => (
                  <li key={bullet.slice(0, 48)}>{bullet}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <h2 id="features">
          <span id="props" className="docs-anchor-alias" aria-hidden="true" />
          Feature matrix &amp; props
        </h2>
        {meta?.propsSource === 'extracted' ? (
          <>
            <p>
              Every feature of {doc.name}, generated from the TypeScript
              props interface in <code>{meta.source}</code> — grouped by
              feature area, with all variant values, defaults and the
              props exercised in this page&apos;s live examples (✓).{' '}
              <span className="docs-required">*</span> marks required
              props.
              {meta.propsNote ? ` ${meta.propsNote}` : ''}
            </p>
            <FeatureMatrix groups={matrix} />
          </>
        ) : (
          <p>
            {doc.name} does not expose an extractable props interface
            {meta?.source ? (
              <>
                {' '}
                (see <code>{meta.source}</code>)
              </>
            ) : null}
            , so there is no props table to show rather than an invented
            one. The usage above reflects its real API.
          </p>
        )}

        <h2 id="accessibility">Accessibility</h2>
        <p>
          Keyboard operable with a visible focus ring, ARIA roles and
          labels from the Filament spec, RTL-safe logical properties, and
          reduced-motion support in Smooth mode. Interactive states follow
          the production component, including cursor behaviour (pointer on
          clickable, wait while processing, default when disabled).
        </p>

        <PrevNext href={`/docs/components/${doc.slug}`} />
      </article>
      <DocsToc items={toc} />
    </div>
  );
}
