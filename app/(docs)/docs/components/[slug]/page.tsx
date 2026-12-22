import Link from 'next/link';
import { notFound } from 'next/navigation';
import { COMPONENT_DOCS } from '../../../../../src/docs/components-data';

export const revalidate = 3600;
export function generateStaticParams() {
  return COMPONENT_DOCS.map((c) => ({ slug: c.slug }));
}

const GALLERY: Record<string, string> = {
  primitives: '/gallery/primitives', schemas: '/gallery/schemas', forms: '/gallery/forms',
  infolists: '/gallery/infolists', notifications: '/gallery/notifications',
  actions: '/gallery/actions', tables: '/gallery/tables', widgets: '/gallery/widgets',
  navigation: '/gallery/navigation', panels: '/gallery/panels',
};

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = COMPONENT_DOCS.find((c) => c.slug === slug);
  if (!doc) notFound();
  const usage = `import { ${doc.name} } from 'filament-ui-react/components/${doc.category}';\n\nexport function Example() {\n  return <${doc.name} />;\n}`;
  return (
    <article>
      <p style={{ textTransform: 'capitalize', opacity: 0.7 }}>{doc.category}</p>
      <h1 style={{ fontSize: 32, fontWeight: 700 }}>{doc.name}</h1>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28 }}>Preview</h2>
      <p>Live interactive preview in the{' '}
        <Link href={GALLERY[doc.category] ?? '/gallery'}>{doc.category} gallery</Link>{' '}
        (all variants and states, light/dark, RTL, Classic/Smooth).</p>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28 }}>Usage</h2>
      <pre style={{ padding: 16, borderRadius: 12, overflowX: 'auto', background: 'var(--role-surface-muted, #f4f4f5)' }}><code>{usage}</code></pre>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28 }}>Props</h2>
      <p>Props are typed in TypeScript; see the component source in{' '}
        <code>src/components/{doc.category}/</code> and the spec in the
        documentation package. Values come from design tokens only — no
        hard-coded hex/px outside token files.</p>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28 }}>Variants &amp; states</h2>
      <p>Hover, focus, active, disabled and processing states follow the
      Filament production component, including cursor behavior
      (pointer on clickable, wait while processing, default when disabled).</p>
      <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28 }}>Accessibility</h2>
      <p>Keyboard operable with visible focus ring, ARIA roles/labels from
      the spec, RTL-safe logical properties, and reduced-motion support
      in Smooth mode.</p>
    </article>
  );
}
