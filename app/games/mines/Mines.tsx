'use client';
import { useState } from 'react';
import gsap from 'gsap';
import { useStore, rand, fmt } from '@/lib/store';
import { img } from '@/lib/asset';
import { BetInput, Stat } from '@/components/BetPanel';

const N = 25;
const multFor = (mines: number, picks: number) => { let m = 1; for (let i = 0; i < picks; i++) m *= (N - i) / (N - mines - i); return +(m * 0.97).toFixed(2); };

export default function Mines() {
  const { placeBet, settle, toast } = useStore();
  const [bet, setBet] = useState(10);
  const [mines, setMines] = useState(3);
  const [board, setBoard] = useState<boolean[] | null>(null);
  const [open, setOpen] = useState<number[]>([]);
  const [state, setState] = useState<'idle' | 'play' | 'boom' | 'won'>('idle');
  const picks = open.length;
  const cur = picks ? multFor(mines, picks) : 1;
  const next = multFor(mines, picks + 1);

  const start = () => {
    if (!placeBet('mines', bet)) return;
    const cells = Array(N).fill(false); let k = 0;
    while (k < mines) { const i = Math.floor(rand() * N); if (!cells[i]) { cells[i] = true; k++; } }
    setBoard(cells); setOpen([]); setState('play');
  };
  const reveal = (i: number, el: HTMLElement) => {
    if (state !== 'play' || !board || open.includes(i)) return;
    gsap.fromTo(el, { rotateY: 90 }, { rotateY: 0, duration: 0.35, ease: 'back.out(2)' });
    if (board[i]) {
      setOpen((o) => [...o, i]); setState('boom'); settle('mines', bet, 0);
      gsap.fromTo('.mines-grid', { x: -8 }, { x: 8, duration: 0.05, repeat: 7, yoyo: true, clearProps: 'x' });
      toast({ kind: 'lose', title: 'Boom. You hit a mine', text: `Lost ${fmt(bet)} credits` });
    } else {
      const o = [...open, i]; setOpen(o);
      if (o.length === N - mines) cashOut(o.length);
    }
  };
  const cashOut = (p = picks) => {
    if (state !== 'play' || !p) return;
    const m = multFor(mines, p); const won = settle('mines', bet, m); setState('won');
    toast({ kind: 'win', title: `Cashed out at ${m}×`, text: `+${fmt(won)} credits` });
  };
  const done = state === 'boom' || state === 'won';
  return (
    <div className="gwrap">
      <aside className="gside panel">
        <BetInput value={bet} onChange={setBet} disabled={state === 'play'} />
        <div className="field"><label className="bet-l" htmlFor="mn">Mines</label>
          <div className="seg seg-5">{[1, 3, 5, 10, 24].map((m) => <button key={m} className={mines === m ? 'on' : ''} disabled={state === 'play'} onClick={() => setMines(m)}>{m}</button>)}</div>
          <input id="mn" type="range" min={1} max={24} value={mines} disabled={state === 'play'} onChange={(e) => setMines(+e.target.value)} className="range" /></div>
        <div className="gside-stats"><Stat label="Current" value={`${cur.toFixed(2)}×`} accent={picks > 0} /><Stat label="Next tile" value={`${next.toFixed(2)}×`} /></div>
        {state === 'play'
          ? <button className="btn btn-green btn-lg btn-block" onClick={() => cashOut()} disabled={!picks}>{picks ? `Cash out ${fmt(bet * cur)}` : 'Pick a tile'}</button>
          : <button className="btn btn-neon btn-lg btn-block" onClick={start}>{done ? 'Play again' : 'Make a bet'}</button>}
        {state === 'play' && <button className="btn btn-dark btn-sm" onClick={() => { const free = Array.from({ length: N }, (_, i) => i).filter((i) => !open.includes(i)); const i = free[Math.floor(rand() * free.length)]; const el = document.querySelector<HTMLElement>(`[data-tile="${i}"]`); if (el) reveal(i, el); }}>Pick random tile</button>}
      </aside>
      <div className="gstage mines-stage">
        <img className="gstage-bg" src={img('bg/neon-street.webp')} alt="" />
        <div className="mines-grid" role="grid" aria-label="Mines field">
          {Array.from({ length: N }, (_, i) => {
            const isOpen = open.includes(i) || (done && board);
            const bomb = board?.[i];
            return (
              <button key={i} data-tile={i} className={`tile ${isOpen ? 'open' : ''} ${isOpen && bomb ? 'bomb' : ''} ${isOpen && !bomb ? 'gem' : ''} ${done && !open.includes(i) ? 'ghost' : ''}`}
                onClick={(e) => reveal(i, e.currentTarget)} disabled={state !== 'play' || open.includes(i)} aria-label={isOpen ? (bomb ? 'Mine' : 'Safe') : `Tile ${i + 1}`}>
                {isOpen && <img src={img(`icons/${bomb ? 'mines' : 'btc'}.webp`)} alt="" />}
              </button>
            );
          })}
        </div>
        {state === 'idle' && <div className="gstage-hint">Set your bet and number of mines, then press Make a bet</div>}
        {state === 'won' && <div className="gstage-hint win">You won {fmt(bet * cur)} credits</div>}
      </div>
    </div>
  );
}
