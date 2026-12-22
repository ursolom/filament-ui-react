import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DOC_SECTIONS } from '../../../../src/docs/sections';

export const revalidate = 3600;
export function generateStaticParams() {
  return DOC_SECTIONS.map((s) => ({ section: s.slug }));
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const doc = DOC_SECTIONS.find((s) => s.slug === section);
  if (!doc) notFound();
  return (
    <article>
      <h1 style={{ fontSize: 32, fontWeight: 700 }}>{doc.title}</h1>
      {doc.body.map((p, i) => <p key={i} style={{ marginTop: 16, lineHeight: 1.7 }}>{p}</p>)}
      <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 32 }}>Live preview</h2>
      <ul>
        {doc.links.map(([label, href]) => (
          <li key={href}><Link href={href}>{label}</Link></li>
        ))}
      </ul>
    </article>
  );
}
