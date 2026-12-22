import Link from 'next/link';
import { COMPONENT_DOCS, DOC_CATEGORIES } from '../../../../src/docs/components-data';

export const revalidate = 3600;

export default function ComponentsIndex() {
  return (
    <article>
      <h1 style={{ fontSize: 32, fontWeight: 700 }}>Components</h1>
      <p style={{ marginTop: 12 }}>{COMPONENT_DOCS.length} components across {DOC_CATEGORIES.length} categories.</p>
      {DOC_CATEGORIES.map((cat) => (
        <section key={cat} id={cat}>
          <h2 style={{ fontSize: 22, fontWeight: 600, marginTop: 28, textTransform: 'capitalize' }}>{cat}</h2>
          <ul style={{ columns: 2, marginTop: 8 }}>
            {COMPONENT_DOCS.filter((c) => c.category === cat).map((c) => (
              <li key={c.slug}><Link href={`/docs/components/${c.slug}`}>{c.name}</Link></li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
