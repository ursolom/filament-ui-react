import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { COMPONENT_DOCS } from '../../../../../src/docs/components-data';
import { COMPONENT_META } from '../../../../../src/docs/component-meta';
import { EXAMPLE_MANIFEST } from '../../../../../src/docs/examples/manifest';
import { ExampleSection } from '../../../../../src/docs/examples';
import { CodeBlock } from '../../../../../src/docs/CodeBlock';
import {
  InstallSection,
  PrevNext,
  usageCode,
} from '../../../../../src/docs/page-parts';
import { CopyForAiButton, DocsToc } from '../../../../../src/docs/ui-client';
import { CATEGORY_LABELS } from '../../../../../src/docs/nav';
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
  const hasDefaults = meta?.props.some((p) => p.default !== undefined);

  const integration = integrationSections(doc, meta);

  const toc = [
    { id: 'preview', label: 'Preview' },
    ...(example?.variants ? [{ id: 'variants', label: 'Variants' }] : []),
    { id: 'installation', label: 'Installation' },
    { id: 'usage', label: 'Usage' },
    ...integration.map((section) => ({
      id: section.id,
      label: section.title,
    })),
    { id: 'props', label: 'Props' },
    { id: 'accessibility', label: 'Accessibility' },
  ];

  return (
    <div className="docs-page">
      <article className="docs-article">
        <p className="docs-eyebrow">
          <Link href={`/docs/components#${doc.category}`}>
            {CATEGORY_LABELS[doc.category] ?? doc.category}
          </Link>
        </p>
        <h1 className="docs-title">{doc.name}</h1>
        <p className="docs-lede">{meta?.description}</p>
        <div className="docs-badges">
          <span className="docs-badge">
            {CATEGORY_LABELS[doc.category] ?? doc.category}
          </span>
          <span className="docs-badge">
            {curated ? 'Live example' : 'Generic preview'}
          </span>
          {meta?.propsSource === 'extracted' ? (
            <span className="docs-badge">{meta.props.length} props</span>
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

        <h2 id="preview">Preview</h2>
        <ExampleSection
          category={doc.category}
          slug={doc.slug}
          name={doc.name}
          propNames={(meta?.props ?? []).map((p) => p.name)}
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
        {curated ? (
          <p>
            The preview code tab above shows a fuller, working example with
            state wired up.
          </p>
        ) : null}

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

        <h2 id="props">Props</h2>
        {meta?.propsSource === 'extracted' ? (
          <>
            <p>
              Extracted from the TypeScript props interface in{' '}
              <code>{meta.source}</code> by{' '}
              <code>scripts/generate-docs-meta.mjs</code>.{' '}
              <span className="docs-required">*</span> marks required props.
              {meta.propsNote ? ` ${meta.propsNote}` : ''}
            </p>
            <div className="docs-table-wrap">
              <table className="docs-table">
                <thead>
                  <tr>
                    <th>Prop</th>
                    <th>Type</th>
                    {hasDefaults ? <th>Default</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {meta.props.map((prop) => (
                    <tr key={prop.name}>
                      <td className="docs-prop-name">
                        <code>{prop.name}</code>
                        {prop.required ? (
                          <span className="docs-required" title="Required">
                            *
                          </span>
                        ) : null}
                      </td>
                      <td>
                        <code>{prop.type}</code>
                      </td>
                      {hasDefaults ? (
                        <td>
                          {prop.default !== undefined ? (
                            <code>{prop.default}</code>
                          ) : (
                            <span className="docs-muted">—</span>
                          )}
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
