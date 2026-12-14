'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { GAMES, PLAYERS } from '@/lib/data';
import { img } from '@/lib/asset';
import { useStore, fmt } from '@/lib/store';
import Avatar from './Avatar';

type Row = { id: number; game: string; player: string; avatar: string; time: number; wager: number; mult: number; me?: boolean };
const make = (id: number): Row => {
  const g = GAMES[Math.floor(Math.random() * GAMES.length)]; const p = PLAYERS[Math.floor(Math.random() * PLAYERS.length)];
  const mult = Math.random() < 0.45 ? +(Math.random() * 0.9).toFixed(2) : +(1 + Math.random() * Math.random() * 12).toFixed(2);
  return { id, game: g.slug, player: p.name, avatar: p.avatar, time: Math.floor(Math.random() * 25) + 3, wager: [5, 10, 12, 15, 20, 25, 50, 100][Math.floor(Math.random() * 8)], mult };
};

export default function Winners({ rows = 6, title = 'Crime Kings of the week' }: { rows?: number; title?: string }) {
  const [list, setList] = useState<Row[]>([]);
  const [tab, setTab] = useState<'all' | 'mine'>('all');
  const bets = useStore((s) => s.bets);
  useEffect(() => {
    let id = 100; setList(Array.from({ length: rows }, (_, i) => make(i)));
    const t = setInterval(() => setList((l) => [make(id++), ...l].slice(0, rows)), 2600);
    return () => clearInterval(t);
  }, [rows]);
  const mine: Row[] = bets.slice(0, rows).map((b, i) => ({ id: i, game: b.game, player: 'You', avatar: useStore.getState().user?.avatar || 'gunman', time: Math.floor((Date.now() - b.time) / 1000), wager: b.bet, mult: b.mult, me: true }));
  const data = tab === 'all' ? list : mine;
  const title_ = (slug: string) => GAMES.find((g) => g.slug === slug)?.title || slug.replace(/^\w/, (c) => c.toUpperCase());
  return (
    <div className="winners">
      <div className="sec-head"><h2 className="h-sec">{title}</h2>
        <div className="tabs"><button className={`tab ${tab === 'all' ? 'on' : ''}`} onClick={() => setTab('all')}>Live bets</button><button className={`tab ${tab === 'mine' ? 'on' : ''}`} onClick={() => setTab('mine')}>My bets</button></div></div>
      <div className="tbl-wrap">
        <table className="table">
          <thead><tr><th>Game</th><th>Player</th><th className="hide-m">Time</th><th>Wager</th><th className="hide-m">Multiplier</th><th>Payout</th></tr></thead>
          <tbody>
            {data.length === 0 && <tr><td colSpan={6} className="muted" style={{ textAlign: 'center' }}>{tab === 'mine' ? 'No bets yet. Play any game and your results show up here.' : '…'}</td></tr>}
            {data.map((r) => {
              const thumb = GAMES.some((g) => g.slug === r.game) ? `games/${r.game}.webp` : `icons/${({ crash: 'rocket', roulette: 'roulette', mines: 'mines', dice: 'dice', slot: 'slot', wheel: 'wheel' } as Record<string, string>)[r.game] || 'slot'}.webp`;
              return (
                <tr key={r.id + r.game + r.player} className={r.me ? 'me' : r.mult >= 5 ? 'me' : ''}>
                  <td><Link href={GAMES.some((g) => g.slug === r.game) ? `/game/${r.game}` : `/games/${r.game}`} className="cell"><img src={img(thumb)} alt="" className="tthumb" />{title_(r.game)}</Link></td>
                  <td><span className="cell"><Avatar src={r.avatar} size={28} />{r.player}</span></td>
                  <td className="hide-m dim">{r.time}s</td>
                  <td className="mono">${fmt(r.wager)}</td>
                  <td className={`hide-m mono ${r.mult >= 1 ? 'green' : 'dim'}`}>{r.mult.toFixed(2)}×</td>
                  <td className={`mono ${r.mult >= 1 ? 'green' : ''}`}>${fmt(r.wager * r.mult)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
