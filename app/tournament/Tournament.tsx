'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PLAYERS, GAMES } from '@/lib/data';
import { img } from '@/lib/asset';
import { useStore, fmt } from '@/lib/store';
import Countdown from '@/components/Countdown';
import Avatar from '@/components/Avatar';
import GameRow from '@/components/GameRow';

const PRIZES = [5000, 2500, 1500, 1000, 750, 500, 400, 300, 200, 100];
export default function Tournament() {
  const { user, bets, openModal } = useStore();
  const [m, setM] = useState(false); useEffect(() => setM(true), []);
  const [joined, setJoined] = useState(false);
  useEffect(() => setJoined(localStorage.getItem('cv-tourn') === '1'), []);
  const myPts = Math.round(bets.reduce((a, b) => a + b.bet * Math.max(1, b.mult), 0));
  const base = PLAYERS.map((p, i) => ({ ...p, pts: [18420, 15210, 13980, 11200, 9870, 8120, 6400, 5120, 3900][i] }));
  const rows = m && user && joined ? [...base, { name: user.name + ' (you)', avatar: user.avatar, pts: myPts, me: true }].sort((a, b) => b.pts - a.pts) : base;
  const join = () => { if (!user) return openModal('signup'); localStorage.setItem('cv-tourn', '1'); setJoined(true); useStore.getState().toast({ kind: 'info', title: 'You joined Crime Kings', text: 'Every bet now earns points.' }); };
  return (
    <div className="wrap page">
      <section className="banner banner-tourn tourn-hero">
        <img className="banner-bg" src={img('bg/city-blue.webp')} alt="" />
        <img className="banner-l big" src={img('art/girl-bat.webp')} alt="" />
        <div className="banner-copy right">
          <span className="eyebrow">Weekly tournament</span>
          <h1 className="display">Crime Kings</h1>
          <p className="muted">Play any game. Every credit you bet, multiplied by your win, turns into points. Top 10 share 12,250 demo credits.</p>
          <Countdown />
          {m && joined && user ? <span className="pill joined">You are in · {myPts.toLocaleString()} pts</span> : <button className="btn btn-neon btn-lg" onClick={join}>Join tournament</button>}
        </div>
      </section>
      <div className="tourn-grid">
        <section className="panel tourn-board">
          <div className="sec-head"><h2 className="h-sec">Leaderboard</h2><span className="pill"><i className="live-dot" />Live</span></div>
          <div className="podium">{rows.slice(0, 3).map((r, i) => <div key={r.name} className={`pod p${i}`}><Avatar src={r.avatar} size={i === 0 ? 92 : 72} /><b>{r.name}</b><span className="mono">{r.pts.toLocaleString()} pts</span><span className="pod-r">{i + 1}</span></div>)}</div>
          <table className="table"><thead><tr><th>#</th><th>Player</th><th>Points</th><th>Prize</th></tr></thead><tbody>
            {rows.map((r, i) => <tr key={r.name} className={'me' in r ? 'me' : ''}><td className="mono">{i + 1}</td><td><span className="cell"><Avatar src={r.avatar} size={30} />{r.name}</span></td><td className="mono">{r.pts.toLocaleString()}</td><td className="mono green">{PRIZES[i] ? fmt(PRIZES[i]) : '—'}</td></tr>)}
          </tbody></table>
        </section>
        <aside className="panel tourn-rules">
          <h2 className="h-sec">Prize pool</h2>
          <ul className="prizes">{PRIZES.slice(0, 5).map((p, i) => <li key={i}><span>{['1st', '2nd', '3rd', '4th', '5th'][i]} place</span><b className="mono">{fmt(p)}</b></li>)}<li><span>6th to 10th</span><b className="mono">100 – 500</b></li></ul>
          <h2 className="h-sec">Rules</h2>
          <ol className="muted"><li>Join once, play all week.</li><li>Points = bet × win multiplier (minimum 1×).</li><li>All games count, originals included.</li><li>Ends Sunday 23:59. Prizes go to the demo wallet.</li></ol>
          <Link href="/lobby" className="btn btn-ghost btn-block">Play now</Link>
        </aside>
      </div>
      <GameRow title="Tournament games" games={GAMES.slice(0, 12)} href="/lobby" />
    </div>
  );
}
