import Link from 'next/link';
import { img } from '@/lib/asset';
export default function NotFound() {
  return (
    <div className="wrap page"><div className="nf">
      <img className="nf-bg" src={img('bg/street-red.webp')} alt="" />
      <img className="nf-ch" src={img('art/cop.webp')} alt="" />
      <div className="nf-copy"><span className="eyebrow">Error 404</span><h1 className="display">Busted.<br />Page not found</h1><p className="muted">This street leads nowhere. Head back before the cops show up.</p>
        <div className="gate-cta"><Link href="/" className="btn btn-neon btn-lg">Back home</Link><Link href="/lobby" className="btn btn-ghost btn-lg">Open lobby</Link></div></div>
    </div></div>
  );
}
