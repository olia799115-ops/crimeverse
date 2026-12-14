import Link from 'next/link';
import { ORIGINALS } from '@/lib/data';
import { img } from '@/lib/asset';

export default function Originals() {
  return (
    <section className="section">
      <div className="sec-head"><h2 className="h-sec">Original games</h2><span className="pill">Crimeverse exclusive</span></div>
      <div className="orig" data-reveal="stagger">
        {ORIGINALS.map((o) => (
          <Link key={o.slug} href={o.href} className="orig-card">
            <img className="orig-bg" src={img('bg/palms-pink.webp')} alt="" loading="lazy" />
            <span className="orig-ring" />
            <img className="orig-ic" src={img(`icons/${o.icon}.webp`)} alt="" loading="lazy" />
            <span className="orig-t">{o.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
