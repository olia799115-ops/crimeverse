'use client';
import { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useStore, rand, fmt } from '@/lib/store';
import { img } from '@/lib/asset';
import Icon from '@/components/Icon';
import Coin from '@/components/Coin';

const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const CHIPS = [1, 10, 100, 1000];
type BetKey = string; // n:17, dozen:1, col:1, low, high, even, odd, red, black

const covers = (k: BetKey, n: number) => {
  if (k.startsWith('n:')) return Number(k.slice(2)) === n;
  if (n === 0) return false;
  if (k.startsWith('dozen:')) return Math.ceil(n / 12) === Number(k.slice(6));
  if (k.startsWith('col:')) return ((n - 1) % 3) + 1 === Number(k.slice(4));
  return ({ low: n <= 18, high: n >= 19, even: n % 2 === 0, odd: n % 2 === 1, red: RED.has(n), black: !RED.has(n) } as Record<string, boolean>)[k] ?? false;
};
const payout = (k: BetKey) => (k.startsWith('n:') ? 36 : k.startsWith('dozen') || k.startsWith('col') ? 3 : 2);
const color = (n: number) => (n === 0 ? 'g' : RED.has(n) ? 'r' : 'b');

function Wheel({ wheelRef, ballRef }: { wheelRef: React.RefObject<SVGGElement | null>; ballRef: React.RefObject<SVGGElement | null> }) {
  const seg = 360 / 37;
  const R = 200, r = 140;
  const pt = (a: number, rad: number) => [250 + rad * Math.sin((a * Math.PI) / 180), 250 - rad * Math.cos((a * Math.PI) / 180)];
  return (
    <svg viewBox="0 0 500 500" className="rw-svg" aria-hidden="true">
      <defs>
        <radialGradient id="rwHub" cx="50%" cy="45%"><stop offset="0" stopColor="#5b3bd6" /><stop offset="1" stopColor="#120c3d" /></radialGradient>
        <linearGradient id="rwRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff7be6" /><stop offset=".5" stopColor="#3a2a8a" /><stop offset="1" stopColor="#1fc7c4" /></linearGradient>
      </defs>
      <circle cx="250" cy="250" r="246" fill="#120a2e" stroke="url(#rwRim)" strokeWidth="8" />
      <circle cx="250" cy="250" r="226" fill="#1a0f3e" stroke="rgba(255,255,255,.08)" />
      {Array.from({ length: 12 }, (_, i) => { const [x, y] = pt(i * 30 + 15, 236); return <circle key={i} cx={x} cy={y} r="4" fill="#fabe00" opacity=".8" />; })}
      <g ref={wheelRef} style={{ transformOrigin: '250px 250px' }}>
        {ORDER.map((n, i) => {
          const a0 = i * seg - seg / 2, a1 = a0 + seg;
          const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [x2, y2] = pt(a1, r), [x3, y3] = pt(a0, r);
          const [tx, ty] = pt(i * seg, (R + r) / 2 + 6);
          const c = color(n);
          return (
            <g key={n}>
              <path d={`M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1} L${x2},${y2} A${r},${r} 0 0 0 ${x3},${y3} Z`} fill={c === 'g' ? '#13c879' : c === 'r' ? '#f45bd2' : '#2b1868'} stroke="#0d0726" strokeWidth="1.5" />
              <text x={tx} y={ty} fill="#fff" fontSize="15" fontFamily="Russo One" textAnchor="middle" dominantBaseline="middle" transform={`rotate(${i * seg} ${tx} ${ty})`}>{n}</text>
            </g>
          );
        })}
        <circle cx="250" cy="250" r={r} fill="url(#rwHub)" stroke="#0d0726" strokeWidth="3" />
        {Array.from({ length: 8 }, (_, i) => { const [x, y] = pt(i * 45, 120); return <line key={i} x1="250" y1="250" x2={x} y2={y} stroke="rgba(250,97,216,.35)" strokeWidth="6" strokeLinecap="round" />; })}
        <circle cx="250" cy="250" r="44" fill="#120c3d" stroke="#ff7be6" strokeWidth="5" />
        <circle cx="250" cy="250" r="18" fill="#ff5fe0" />
      </g>
      <g ref={ballRef} style={{ transformOrigin: '250px 250px' }}>
        <circle cx="250" cy={250 - 214} r="9" fill="#fff" stroke="#ccc" />
      </g>
    </svg>
  );
}

export default function Roulette() {
  const { placeBet, settle, toast, balance } = useStore();
  const [chip, setChip] = useState(10);
  const [bets, setBets] = useState<Record<BetKey, number>>({});
  const [last, setLast] = useState<Record<BetKey, number>>({});
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [win, setWin] = useState<number | null>(null);
  const wheelRef = useRef<SVGGElement>(null);
  const ballRef = useRef<SVGGElement>(null);
  const rot = useRef({ w: 0, b: 0 });
  const total = useMemo(() => Object.values(bets).reduce((a, b) => a + b, 0), [bets]);

  const add = (k: BetKey) => { if (spinning) return; setWin(null); setBets((b) => ({ ...b, [k]: +((b[k] || 0) + chip).toFixed(2) })); };
  const spin = () => {
    if (spinning) return;
    const stake = total || Object.values(last).reduce((a, b) => a + b, 0);
    const use = total ? bets : last;
    if (!stake) { toast({ kind: 'error', title: 'Place a chip first', text: 'Tap a number or an outside bet.' }); return; }
    if (!placeBet('roulette', stake)) return;
    if (!total) setBets(last);
    setSpinning(true); setResult(null); setWin(null);
    const n = ORDER[Math.floor(rand() * 37)];
    const idx = ORDER.indexOf(n), seg = 360 / 37;
    const w = rot.current.w + 360 * 4 + rand() * 360;
    const wNorm = ((w % 360) + 360) % 360;
    const b = rot.current.b - 360 * 6 - (((rot.current.b - (idx * seg + wNorm)) % 360) + 360) % 360;
    rot.current = { w, b };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const d = reduce ? 0.2 : 5;
    gsap.to(wheelRef.current, { rotation: w, duration: d, ease: 'power3.out', svgOrigin: '250 250' });
    gsap.to(ballRef.current, { rotation: b, duration: d * 1.04, ease: 'power3.out', svgOrigin: '250 250', onComplete: () => {
      const won = Object.entries(use).reduce((s, [k, v]) => s + (covers(k, n) ? v * payout(k) : 0), 0);
      settle('roulette', stake, won / stake);
      setResult(n); setHistory((h) => [n, ...h].slice(0, 14)); setLast(use); setSpinning(false); setWin(won);
      setBets({});
      toast(won > 0 ? { kind: 'win', title: `${n} ${color(n) === 'r' ? 'Red' : color(n) === 'b' ? 'Black' : 'Green'} · you win`, text: `+${fmt(won)} credits` } : { kind: 'lose', title: `${n} · no win this time`, text: 'Same bet? Press Make a bet again.' });
    } });
  };

  const Cell = ({ k, children, cls = '' }: { k: BetKey; children: React.ReactNode; cls?: string }) => (
    <button className={`rb ${cls} ${result !== null && covers(k, result) && last[k] ? 'hit' : ''}`} onClick={() => add(k)} disabled={spinning}>
      {children}{bets[k] ? <span className="rchip">{bets[k] >= 1000 ? `${bets[k] / 1000}k` : bets[k]}</span> : null}
    </button>
  );

  return (
    <div className="roul">
      <img className="roul-bg" src={img('bg/roulette.webp')} alt="" />
      <img className="roul-l hide-m" src={img('art/girl-pink-L.webp')} alt="" />
      <img className="roul-r hide-m" src={img('art/girl-teal-R.webp')} alt="" />
      <div className="roul-top">
        <div className="roul-hist" aria-label="Last results">{history.length ? history.map((h, i) => <span key={i} className={`rh rh-${color(h)}`}>{h}</span>) : <span className="dim">Results appear here</span>}</div>
      </div>
      <div className="roul-wheel">
        <Wheel wheelRef={wheelRef} ballRef={ballRef} />
        {result !== null && !spinning && <div className={`roul-res rh-${color(result)}`} key={history.length}><b>{result}</b>{win ? <small>+{fmt(win)}</small> : <small>No win</small>}</div>}
      </div>

      <div className="roul-controls">
        <div className="chips" role="radiogroup" aria-label="Chip value">
          {CHIPS.map((c) => <button key={c} role="radio" aria-checked={chip === c} className={`chip chip-${c} ${chip === c ? 'on' : ''}`} onClick={() => setChip(c)}><span>{c >= 1000 ? '1K' : c}</span></button>)}
        </div>
        <button className="btn btn-neon btn-lg roul-go" onClick={spin} disabled={spinning}>{spinning ? <><span className="spin" />Spinning</> : total || !Object.keys(last).length ? 'Make a bet' : 'Repeat bet'}</button>
        <div className="roul-tot">
          <div><span className="bet-l">Total bet</span><b className="mono"><Coin size={18} />{fmt(total)}</b></div>
          <div><span className="bet-l">Balance</span><b className="mono">{fmt(balance)}</b></div>
          <button className="icon-btn" onClick={() => setBets({})} disabled={spinning || !total} aria-label="Clear bets"><Icon name="close" /></button>
          <button className="icon-btn" onClick={() => setBets((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v * 2])))} disabled={spinning || !total} aria-label="Double bets"><b style={{ fontSize: 13 }}>2×</b></button>
        </div>
      </div>

      <div className="board" role="group" aria-label="Betting table">
        <Cell k="n:0" cls="zero rb-g">0</Cell>
        <div className="nums">
          {[3, 2, 1].map((row) => Array.from({ length: 12 }, (_, i) => { const n = i * 3 + row; return <Cell key={n} k={`n:${n}`} cls={`rb-${color(n)}`}>{n}</Cell>; }))}
        </div>
        <div className="cols">{[3, 2, 1].map((c) => <Cell key={c} k={`col:${c}`}>2:1</Cell>)}</div>
        <div className="dozens">{[1, 2, 3].map((d) => <Cell key={d} k={`dozen:${d}`}>{(d - 1) * 12 + 1} to {d * 12}</Cell>)}</div>
        <div className="outs">
          <Cell k="low">1 to 18</Cell><Cell k="even">Even</Cell>
          <Cell k="red" cls="rb-r"><span className="diamond" /></Cell><Cell k="black" cls="rb-b"><span className="diamond" /></Cell>
          <Cell k="odd">Odd</Cell><Cell k="high">19 to 36</Cell>
        </div>
      </div>
    </div>
  );
}
