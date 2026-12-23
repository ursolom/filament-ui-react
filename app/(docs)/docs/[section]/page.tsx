import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DOC_SECTIONS } from '../../../../src/docs/sections';
import { GUIDES } from '../../../../src/docs/guides';
import { CodeBlock } from '../../../../src/docs/CodeBlock';
import { InstallSection, PrevNext } from '../../../../src/docs/page-parts';
import { DocsToc } from '../../../../src/docs/ui-client';

export const revalidate = 3600;

export function generateStaticParams() {
  return DOC_SECTIONS.map((s) => ({ section: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const doc = DOC_SECTIONS.find((s) => s.slug === section);
  if (!doc) return {};
  return { title: doc.title, description: doc.description };
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const doc = DOC_SECTIONS.find((s) => s.slug === section);
  if (!doc) notFound();

  const guide = GUIDES[doc.slug];
  /* Eyebrow mirrors the sidebar section the page lives in. */
  const eyebrow = ['installation', 'cli'].includes(doc.slug)
    ? 'Getting Started'
    : ['backend-adapters', 'hooks'].includes(doc.slug)
      ? 'Backend & Data'
      : 'Concepts';
  const toc = [
    { id: 'overview', label: 'Overview' },
    ...(guide ? guide.toc.filter((item) => item.id !== 'overview') : []),
    ...(doc.slug === 'installation'
      ? [
          { id: 'install-package', label: 'Install the package' },
          { id: 'styles', label: 'Import the styles' },
          { id: 'theme', label: 'Theme & dark mode' },
        ]
      : []),
    { id: 'explore', label: 'Explore' },
  ];

  return (
    <div className="docs-page">
      <article className="docs-article">
        <p className="docs-eyebrow">{eyebrow}</p>
        <h1 className="docs-title">{doc.title}</h1>
        <p className="docs-lede">{doc.description}</p>

        <h2 id="overview">Overview</h2>
        {doc.body.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}

        {guide
          ? guide.sections.map((section) => (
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
            ))
          : null}

        {doc.slug === 'installation' ? (
          <>
            <h2 id="install-package">Install the package</h2>
            <InstallSection
              importLine={`import { Button } from 'filament-ui-react/components/primitives';
import { TextInput } from 'filament-ui-react/components/forms';`}
            />
            <h2 id="styles">Import the styles</h2>
            <p>
              Tailwind CSS v4 loads first so the token theme can register
              its utilities; then the design tokens and the component
              sheets you use — or the whole bundle:
            </p>
            <CodeBlock
              title="app/globals.css"
              language="css"
              code={`@import "tailwindcss";
@import "filament-ui-react/tokens.css";
@import "filament-ui-react/components/primitives/primitives.css";
@import "filament-ui-react/components/forms/forms.css";
/* or everything: @import "filament-ui-react/styles.css"; */`}
            />
            <h2 id="theme">Theme &amp; dark mode</h2>
            <p>
              The light/dark/system choice persists in
              localStorage under <code>filament:theme:mode</code>{' '}
              (light is the default only when nothing is stored).
              Inline the init script in your root layout head so
              the stored choice applies before first paint — no
              flash, and no reverting to light on reload:
            </p>
            <CodeBlock
              title="app/layout.tsx"
              code={`import { THEME_INIT_SCRIPT }
  from 'filament-ui-react/tokens';

<html lang="en" suppressHydrationWarning>
  <head>
    <script dangerouslySetInnerHTML={
      { __html: THEME_INIT_SCRIPT } } />
  </head>
  <body>{children}</body>
</html>`}
            />
            <CodeBlock
              title="theme.ts"
              code={`import { applyThemeMode, applyThemeVariant }
  from 'filament-ui-react/tokens';

applyThemeVariant('demo'); // 'demo' = Blue/Albert Sans,
                           // 'production' = Amber/Inter
applyThemeMode('system');  // 'system' | 'light' | 'dark'
// persists the choice; every mounted switcher follows it`}
            />
          </>
        ) : null}

        <h2 id="explore">Explore</h2>
        <div className="docs-card-grid">
          {doc.links.map(([label, href]) => (
            <Link key={href} className="docs-card" href={href}>
              <h3>{label}</h3>
              <p>
                <code>{href}</code>
              </p>
            </Link>
          ))}
        </div>

        <PrevNext href={`/docs/${doc.slug}`} />
      </article>
      <DocsToc items={toc} />
    </div>
  );
}
