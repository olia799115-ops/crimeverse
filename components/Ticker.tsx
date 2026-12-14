import Link from 'next/link';
import { GAMES } from '@/lib/data';
import { img } from '@/lib/asset';
export default function Ticker() {
  const list = [...GAMES.slice(0, 9), ...GAMES.slice(0, 9)];
  return (
    <section className="ticker-sec">
      <div className="sec-head"><h2 className="h-sec">Top games</h2><span className="pill"><i className="live-dot" />Live players</span></div>
      <div className="ticker"><div className="ticker-track">
        {list.map((g, i) => (
          <Link key={i} href={`/game/${g.slug}`} className="tick" tabIndex={i >= 9 ? -1 : 0}>
            <img src={img(`games/${g.slug}.webp`)} alt="" />
            <span><b>{g.title}</b><small><i className="live-dot" />{g.players.toLocaleString()}</small></span>
          </Link>
        ))}
      </div></div>
    </section>
  );
}
