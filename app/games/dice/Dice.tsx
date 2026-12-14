'use client';
import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useStore, rand, fmt } from '@/lib/store';
import { img } from '@/lib/asset';
import { BetInput, Stat } from '@/components/BetPanel';

export default function Dice() {
  const { placeBet, settle, toast } = useStore();
  const [bet, setBet] = useState(10);
  const [target, setTarget] = useState(50);
  const [over, setOver] = useState(false);
  const [roll, setRoll] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [hist, setHist] = useState<{ v: number; w: boolean }[]>([]);
  const num = useRef<HTMLSpanElement>(null);
  const chance = over ? 100 - target : target;
  const mult = +(97 / chance).toFixed(4);
  const go = () => {
    if (busy || !placeBet('dice', bet)) return;
    setBusy(true);
    const v = +(rand() * 100).toFixed(2);
    const o = { n: roll ?? 50 };
    gsap.to(o, { n: v, duration: 0.8, ease: 'power3.out', onUpdate: () => { if (num.current) num.current.textContent = o.n.toFixed(2); }, onComplete: () => {
      const w = over ? v > target : v < target;
      const won = settle('dice', bet, w ? mult : 0);
      setRoll(v); setHist((h) => [{ v, w }, ...h].slice(0, 10)); setBusy(false);
      toast(w ? { kind: 'win', title: `Rolled ${v.toFixed(2)}`, text: `+${fmt(won)} credits` } : { kind: 'lose', title: `Rolled ${v.toFixed(2)}`, text: 'Not this time.' });
    } });
  };
  const won = roll !== null && (over ? roll > target : roll < target);
  return (
    <div className="gwrap">
      <aside className="gside panel">
        <BetInput value={bet} onChange={setBet} disabled={busy} />
        <div className="seg seg-2"><button className={!over ? 'on' : ''} onClick={() => setOver(false)}>Roll under</button><button className={over ? 'on' : ''} onClick={() => setOver(true)}>Roll over</button></div>
        <div className="gside-stats"><Stat label="Multiplier" value={`${mult.toFixed(2)}×`} /><Stat label="Win chance" value={`${chance.toFixed(0)}%`} /></div>
        <Stat label="Payout on win" value={fmt(bet * mult)} accent />
        <button className="btn btn-neon btn-lg btn-block" onClick={go} disabled={busy}>{busy ? 'Rolling' : 'Roll dice'}</button>
      </aside>
      <div className="gstage dice-stage">
        <img className="gstage-bg" src={img('bg/skyline-dusk.webp')} alt="" />
        <div className="dice-hist">{hist.map((h, i) => <span key={i} className={h.w ? 'w' : 'l'}>{h.v.toFixed(2)}</span>)}</div>
        <img className={`dice-ic ${busy ? 'rolling' : ''}`} src={img('icons/dice.webp')} alt="" />
        <div className={`dice-num mono ${roll !== null && !busy ? (won ? 'green' : 'lose') : ''}`}><span ref={num}>{roll?.toFixed(2) ?? '50.00'}</span></div>
        <div className="dice-track">
          <div className="dice-bar" style={{ ['--t' as string]: `${target}%` }} data-over={over} />
          <input type="range" min={2} max={98} value={target} onChange={(e) => setTarget(+e.target.value)} aria-label="Target" disabled={busy} />
          {roll !== null && <span className={`dice-mark ${won ? 'w' : 'l'}`} style={{ left: `${roll}%` }}>{roll.toFixed(0)}</span>}
          <div className="dice-scale"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
        </div>
        <p className="gstage-hint">Win if the roll is {over ? 'over' : 'under'} <b>{target}</b></p>
      </div>
    </div>
  );
}
