import Link from 'next/link';
import { notFound } from 'next/navigation';
import { INFO_PAGES } from '@/lib/data';
export function generateStaticParams() { return Object.keys(INFO_PAGES).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return { title: INFO_PAGES[slug]?.title }; }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const p = INFO_PAGES[slug]; if (!p) notFound();
  return (
    <div className="wrap page info">
      <aside className="info-nav panel">{Object.entries(INFO_PAGES).map(([k, v]) => <Link key={k} href={`/info/${k}`} className={k === slug ? 'on' : ''}>{v.title}</Link>)}</aside>
      <article className="info-body"><h1 className="h-sec">{p.title}</h1>{p.body.map((b) => <p key={b} className="muted">{b}</p>)}<p className="dim">Last updated: December 2026 · Crimeverse concept</p></article>
    </div>
  );
}
