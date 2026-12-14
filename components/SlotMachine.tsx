'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useStore, rand, fmt } from '@/lib/store';
import { img } from '@/lib/asset';
import { BetInput, Stat } from './BetPanel';

const SYMS = [
  { id: 'rocket', w: 26, pay: 2 }, { id: 'dice', w: 22, pay: 3 }, { id: 'gift', w: 18, pay: 5 },
  { id: 'piggy', w: 14, pay: 8 }, { id: 'roulette', w: 10, pay: 12 }, { id: 'slot', w: 6, pay: 25 }, { id: 'btc', w: 4, pay: 50 },
];
const TOTAL = SYMS.reduce((a, s) => a + s.w, 0);
const pick = () => { let r = rand() * TOTAL; for (const s of SYMS) { if ((r -= s.w) < 0) return s.id; } return 'rocket'; };
const LINES = [[1, 1, 1], [0, 0, 0], [2, 2, 2], [0, 1, 2], [2, 1, 0]];
const STRIP = 24;

export default function SlotMachine({ game = 'slot', title = 'Neon Sevens', bg = 'bg/street-red.webp', hero }: { game?: string; title?: string; bg?: string; hero?: string }) {
  const { placeBet, settle, toast } = useStore();
  const [bet, setBet] = useState(5);
  const [busy, setBusy] = useState(false);
  const [grid, setGrid] = useState<string[][]>(() => [0, 1, 2].map(() => ['slot', 'btc', 'dice']));
  const [strips, setStrips] = useState<string[][]>([]);
  const [hits, setHits] = useState<number[]>([]);
  const [lastWin, setLastWin] = useState(0);
  const [autoN, setAutoN] = useState(0);
  const reels = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => { setGrid([0, 1, 2].map(() => [pick(), pick(), pick()])); }, []);

  const spin = () => {
    if (busy) return false;
    if (!placeBet(game, bet)) { setAutoN(0); return false; }
    setBusy(true); setHits([]); setLastWin(0);
    const res = [0, 1, 2].map(() => [pick(), pick(), pick()]);
    const st = res.map((col, c) => [...col, ...Array.from({ length: STRIP }, pick), ...grid[c]]);
    setStrips(st);
    requestAnimationFrame(() => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      reels.current.forEach((el, i) => {
        if (!el) return;
        gsap.fromTo(el, { yPercent: -(STRIP + 3) / (STRIP + 6) * 100 }, { yPercent: 0, duration: reduce ? 0.1 : 1.1 + i * 0.35, ease: 'back.out(0.6)',
          onComplete: () => { if (i === 2) finish(res); } });
      });
    });
    return true;
  };
  const finish = (res: string[][]) => {
    setGrid(res); setStrips([]);
    const per = bet / LINES.length; let win = 0; const h: number[] = [];
    LINES.forEach((ln, li) => { const s = ln.map((row, col) => res[col][row]); if (s[0] === s[1] && s[1] === s[2]) { win += per * (SYMS.find((x) => x.id === s[0])!.pay); h.push(li); } else if (s[0] === s[1] && s[0] === 'btc') { win += per * 2; h.push(li); } });
    const paid = settle(game, bet, win / bet);
    setHits(h); setLastWin(paid); setBusy(false);
    if (paid > 0) { toast({ kind: 'win', title: paid >= bet * 10 ? 'Big win!' : 'Line win', text: `+${fmt(paid)} credits` }); gsap.fromTo('.slot-win', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' }); }
  };
  useEffect(() => { if (autoN > 0 && !busy) { const t = setTimeout(() => { if (spin()) setAutoN((n) => n - 1); }, 500); return () => clearTimeout(t); } }); // eslint-disable-line

  return (
    <div className="slot">
      <div className="slot-stage">
        <img className="slot-bg" src={img(bg)} alt="" />
        {hero && <img className="slot-hero hide-m" src={img(hero)} alt="" />}
        <div className="slot-machine">
          <div className="slot-title display">{title}</div>
          <div className="slot-reels">
            {[0, 1, 2].map((c) => (
              <div key={c} className="reel"><div className="reel-in" ref={(el) => { reels.current[c] = el; }}>
                {(strips[c] || grid[c]).map((s, r) => <div key={r} className={`sym ${!strips[c] && hits.some((li) => LINES[li][c] === r) ? 'hit' : ''}`}><img src={img(`icons/${s}.webp`)} alt={s} /></div>)}
              </div></div>
            ))}
            <svg className="slot-lines" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">
              {hits.map((li) => <polyline key={li} points={LINES[li].map((r, c) => `${50 + c * 100},${50 + r * 100}`).join(' ')} />)}
            </svg>
          </div>
          {lastWin > 0 && <div className="slot-win">WIN {fmt(lastWin)}</div>}
        </div>
      </div>
      <div className="slot-panel panel">
        <BetInput value={bet} onChange={setBet} disabled={busy || autoN > 0} label="Total bet (5 lines)" />
        <button className="btn btn-neon btn-lg slot-go" onClick={() => spin()} disabled={busy || autoN > 0}>{busy ? 'Spinning' : 'Spin'}</button>
        <div className="slot-side">
          <Stat label="Last win" value={fmt(lastWin)} accent={lastWin > 0} />
          <div className="stat"><span className="bet-l">Auto spin</span>{autoN ? <button className="btn btn-dark btn-sm btn-block" onClick={() => setAutoN(0)}>Stop auto · {autoN} left</button> : <div className="seg seg-3">{[10, 25, 50].map((n) => <button key={n} onClick={() => setAutoN(n)} disabled={busy}>{n}</button>)}</div>}</div>
        </div>
        <details className="paytable"><summary>Paytable</summary><div>{SYMS.slice().reverse().map((s) => <span key={s.id}><img src={img(`icons/${s.id}.webp`)} alt="" />× 3 = <b>{s.pay}×</b> line bet</span>)}<span className="dim">Two coins from the left pay 2×. 5 fixed lines.</span></div></details>
      </div>
    </div>
  );
}
