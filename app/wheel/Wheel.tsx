'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useStore, rand, fmt } from '@/lib/store';
import { img } from '@/lib/asset';
import Countdown from '@/components/Countdown';

const PRIZES = [25, 50, 0, 100, 25, 250, 50, 0, 500, 25, 100, 1000];
const COLORS = ['#f45bd2', '#2b1868', '#5eead4', '#7f2974', '#f45bd2', '#4318ff', '#2b1868', '#5eead4', '#d710ab', '#2b1868', '#7f2974', '#fabe00'];
const DAY = 864e5;

export default function Wheel() {
  const { user, lastWheel, spinWheel, toast, openModal } = useStore();
  const [m, setM] = useState(false);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState<number | null>(null);
  const ref = useRef<SVGGElement>(null);
  const rot = useRef(0);
  useEffect(() => setM(true), []);
  const ready = m && Date.now() - lastWheel > DAY;
  const seg = 360 / PRIZES.length;
  const go = () => {
    if (!user) return openModal('signup');
    if (!ready || busy) return;
    setBusy(true); setWon(null);
    const i = Math.floor(rand() * PRIZES.length);
    const target = rot.current + 360 * 6 + (360 - ((rot.current % 360) + i * seg) % 360);
    rot.current = target;
    gsap.to(ref.current, { rotation: target, svgOrigin: '250 250', duration: 6, ease: 'power4.out', onComplete: () => {
      setBusy(false); setWon(PRIZES[i]); spinWheel(PRIZES[i]);
      toast(PRIZES[i] ? { kind: 'win', title: `You won ${PRIZES[i]} credits`, text: 'Added to your wallet.' } : { kind: 'info', title: 'Empty slot', text: 'Come back tomorrow for another spin.' });
    } });
  };
  const pt = (a: number, r: number) => [250 + r * Math.sin((a * Math.PI) / 180), 250 - r * Math.cos((a * Math.PI) / 180)];
  return (
    <div className="wheel-page">
      <img className="wheel-bg" src={img('bg/purple-skyline.webp')} alt="" />
      <img className="wheel-char hide-m" src={img('art/girl-cocktail.webp')} alt="" />
      <div className="wheel-copy">
        <span className="eyebrow">Daily bonus</span>
        <h1 className="display">Wheel of fortune</h1>
        <p className="muted">One free spin every 24 hours. Prizes up to 1,000 demo credits drop straight into your wallet.</p>
        {m && !ready && !busy && <div className="wheel-next"><span className="dim">Next free spin in</span><Countdown small to={lastWheel + DAY} /></div>}
        <button className="btn btn-neon btn-lg" onClick={go} disabled={busy || (m && !!user && !ready)}>{!m || !user ? 'Sign up to spin' : busy ? 'Spinning' : ready ? 'Spin the wheel' : 'Come back later'}</button>
        {won !== null && <div className="wheel-won">{won ? `+${fmt(won)} credits` : 'No prize this time'}</div>}
      </div>
      <div className="wheel-box">
        <div className="wheel-pin" />
        <svg viewBox="0 0 500 500" className="wheel-svg">
          <circle cx="250" cy="250" r="246" fill="#120a2e" stroke="#ff7be6" strokeWidth="8" />
          <g ref={ref}>
            {PRIZES.map((p, i) => {
              const a0 = i * seg - seg / 2, a1 = a0 + seg; const [x0, y0] = pt(a0, 226), [x1, y1] = pt(a1, 226); const [tx, ty] = pt(i * seg, 160);
              return <g key={i}><path d={`M250,250 L${x0},${y0} A226,226 0 0 1 ${x1},${y1} Z`} fill={COLORS[i]} stroke="#0d0726" strokeWidth="2" />
                <text x={tx} y={ty} fill={COLORS[i] === '#fabe00' || COLORS[i] === '#5eead4' ? '#120a2e' : '#fff'} fontFamily="Russo One" fontSize={p >= 1000 ? 26 : 30} textAnchor="middle" dominantBaseline="middle" transform={`rotate(${i * seg} ${tx} ${ty})`}>{p || '—'}</text></g>;
            })}
            {PRIZES.map((_, i) => { const [x, y] = pt(i * seg + seg / 2, 236); return <circle key={'d' + i} cx={x} cy={y} r="5" fill="#fff" opacity=".9" />; })}
          </g>
          <circle cx="250" cy="250" r="58" fill="#120c3d" stroke="#ff7be6" strokeWidth="6" />
        </svg>
        <img className="wheel-hub" src={img('icons/wheel.webp')} alt="" />
      </div>
    </div>
  );
}
