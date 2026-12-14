'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Game } from '@/lib/data';
import GameCard from './GameCard';
import Icon from './Icon';

export default function GameRow({ title, games, href }: { title: string; games: Game[]; href?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: true, r: false });
  const upd = () => { const el = ref.current; if (!el) return; setEdge({ l: el.scrollLeft < 4, r: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 }); };
  useEffect(() => { upd(); window.addEventListener('resize', upd); return () => window.removeEventListener('resize', upd); }, []);
  const go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.85, behavior: 'smooth' });
  return (
    <section className="section" data-reveal>
      <div className="sec-head">
        <h2 className="h-sec">{title}</h2>
        <div className="links">
          {href && <Link href={href} className="view-all">View all</Link>}
          <button className="arrow-btn" onClick={() => go(-1)} disabled={edge.l} aria-label="Scroll left"><Icon name="left" /></button>
          <button className="arrow-btn" onClick={() => go(1)} disabled={edge.r} aria-label="Scroll right"><Icon name="right" /></button>
        </div>
      </div>
      <div className="row" ref={ref} onScroll={upd}>{games.map((g) => <GameCard key={g.slug} g={g} />)}</div>
    </section>
  );
}
