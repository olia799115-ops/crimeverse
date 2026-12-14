import Link from 'next/link';
import { PROVIDERS } from '@/lib/data';
import { img } from '@/lib/asset';
export default function Providers() {
  return (
    <section className="section" data-reveal>
      <div className="sec-head"><h2 className="h-sec">Providers</h2><Link href="/lobby" className="view-all">All games</Link></div>
      <div className="provs">{PROVIDERS.map((p) => <Link key={p.id} href={`/lobby?provider=${p.id}`} className="prov" aria-label={p.name}><img src={img(`providers/${p.id}.webp`)} alt={p.name} loading="lazy" /></Link>)}</div>
    </section>
  );
}
