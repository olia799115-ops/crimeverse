'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CATEGORIES, GAMES, ORIGINALS, PROVIDERS, PROMOS } from '@/lib/data';
import { img } from '@/lib/asset';
import { useStore } from '@/lib/store';
import GameCard from '@/components/GameCard';
import Icon from '@/components/Icon';

const SORTS = [['popular', 'Most played'], ['az', 'A to Z'], ['rtp', 'Highest RTP']] as const;

export default function Lobby() {
  const sp = useSearchParams();
  const router = useRouter();
  const [cat, setCat] = useState(sp.get('cat') || 'all');
  const [prov, setProv] = useState(sp.get('provider') || '');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<string>('popular');
  const [loading, setLoading] = useState(true);
  const favs = useStore((s) => s.favorites);
  useEffect(() => { setCat(sp.get('cat') || 'all'); setProv(sp.get('provider') || ''); }, [sp]);
  useEffect(() => { setLoading(true); const t = setTimeout(() => setLoading(false), 350); return () => clearTimeout(t); }, [cat, prov]);
  const pick = (c: string) => { setCat(c); const u = new URLSearchParams(sp.toString()); u.set('cat', c); router.replace(`/lobby?${u}`, { scroll: false }); };

  const list = useMemo(() => {
    let l = GAMES.slice();
    if (cat === 'popular') l = l.filter((g) => g.tags.includes('popular') || g.players > 3000);
    else if (cat === 'new') l = l.filter((g) => g.tags.includes('new') || g.badge === 'new');
    else if (cat === 'favorites') l = l.filter((g) => favs.includes(g.slug));
    else if (['slot', 'crash', 'table', 'live'].includes(cat)) l = l.filter((g) => g.type === cat);
    if (prov) l = l.filter((g) => g.provider === prov);
    if (q.trim()) l = l.filter((g) => g.title.toLowerCase().includes(q.trim().toLowerCase()));
    if (sort === 'az') l.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'rtp') l.sort((a, b) => b.rtp - a.rtp);
    else l.sort((a, b) => b.players - a.players);
    return l;
  }, [cat, prov, q, sort, favs]);

  const showOrig = cat === 'originals' || (cat === 'all' && !prov && !q);
  return (
    <div className="wrap page">
      <section className="lobby-banners" data-reveal="stagger">
        {PROMOS.slice(0, 3).map((p) => (
          <Link key={p.id} href={p.href || '/bonuses'} className="lb">
            <img className="lb-bg" src={img(`bg/${p.bg}.webp`)} alt="" />
            <img className="lb-ch" src={img(`art/${p.art}.webp`)} alt="" />
            <div className="lb-copy"><span className="eyebrow">{p.tag}</span><h3 className="display">{p.title}</h3><span className="btn btn-ghost btn-sm">{p.cta}</span></div>
          </Link>
        ))}
      </section>

      <div className="lobby-bar">
        <div className="cats" role="tablist" aria-label="Categories">
          {[...CATEGORIES, { id: 'favorites', label: 'Favourites' }].map((c) => (
            <button key={c.id} role="tab" aria-selected={cat === c.id} className={`cat ${cat === c.id ? 'on' : ''}`} onClick={() => pick(c.id)}>{c.label}</button>
          ))}
        </div>
        <div className="lobby-tools">
          <label className="l-search"><Icon name="search" size={18} /><input placeholder="Search in lobby" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search in lobby" />{q && <button onClick={() => setQ('')} aria-label="Clear"><Icon name="close" size={16} /></button>}</label>
          <select className="l-sel" value={prov} onChange={(e) => setProv(e.target.value)} aria-label="Provider"><option value="">All providers</option>{PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <select className="l-sel" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </div>
      </div>

      {showOrig && (
        <section className="section">
          <div className="sec-head"><h2 className="h-sec">Original games</h2></div>
          <div className="orig">
            {ORIGINALS.map((o) => (
              <Link key={o.slug} href={o.href} className="orig-card"><img className="orig-bg" src={img('bg/palms-pink.webp')} alt="" /><span className="orig-ring" /><img className="orig-ic" src={img(`icons/${o.icon}.webp`)} alt="" /><span className="orig-t">{o.title}</span></Link>
            ))}
          </div>
        </section>
      )}

      {cat !== 'originals' && (
        <section className="section">
          <div className="sec-head"><h2 className="h-sec">{CATEGORIES.find((c) => c.id === cat)?.label || 'Favourites'} <span className="dim">· {list.length}</span></h2>
            {prov && <button className="pill" onClick={() => setProv('')}>{PROVIDERS.find((p) => p.id === prov)?.name}<Icon name="close" size={14} /></button>}</div>
          {loading ? (
            <div className="grid-games">{Array.from({ length: 12 }, (_, i) => <div key={i} className="skel" style={{ aspectRatio: '275/382' }} />)}</div>
          ) : list.length ? (
            <div className="grid-games">{list.map((g) => <GameCard key={g.slug} g={g} />)}</div>
          ) : (
            <div className="empty panel">
              <img src={img('art/girl-glam.webp')} alt="" />
              <b>{cat === 'favorites' ? 'No favourites yet' : 'Nothing found'}</b>
              <p className="muted">{cat === 'favorites' ? 'Tap the heart on any game to keep it here.' : 'Try another category, provider or search word.'}</p>
              <button className="btn btn-ghost btn-sm" onClick={() => { setQ(''); setProv(''); pick('all'); }}>Show all games</button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
