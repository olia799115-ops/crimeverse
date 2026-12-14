import Link from 'next/link';
import { FOOTER_LINKS } from '@/lib/data';
import { img } from '@/lib/asset';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="ftr-top">
          <div className="ftr-brand">
            <Logo />
            <p className="muted">Crimeverse is a fictional crypto casino concept built for a design portfolio. Every balance is demo credit, no real money is involved.</p>
            <div className="ftr-badges"><span className="pill">18+</span><span className="pill">Demo only</span><span className="pill">Provably random</span></div>
          </div>
          {Object.entries(FOOTER_LINKS).map(([t, links]) => (
            <div key={t} className="ftr-col">
              <h4>{t}</h4>
              {links.map(([l, h]) => <Link key={l} href={h}>{l}</Link>)}
            </div>
          ))}
        </div>
        <div className="ftr-pay">
          <span className="dim">Payment methods</span>
          <div>{Array.from({ length: 14 }, (_, i) => <img key={i} src={img(`pay/p${String(i).padStart(2, '0')}.webp`)} alt="" width={36} height={36} loading="lazy" />)}</div>
        </div>
        <div className="ftr-bot dim">
          <span>© 2026 Crimeverse concept. Design portfolio project.</span>
          <span>Licence: placeholder · Gamble responsibly</span>
        </div>
      </div>
    </footer>
  );
}
