'use client';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useStore, rand, fmt } from '@/lib/store';
import { PLAYERS } from '@/lib/data';
import { img } from '@/lib/asset';
import { BetInput, Stat } from '@/components/BetPanel';
import Avatar from '@/components/Avatar';

type Phase = 'wait' | 'run' | 'crash';
type Bot = { name: string; avatar: string; bet: number; at: number; out?: number };
const crashPoint = () => Math.max(1, Math.floor((0.97 / (1 - rand())) * 100) / 100);
const multAt = (ms: number) => Math.pow(Math.E, 0.00012 * ms);
const WAIT = 6000;

export default function Crash() {
  const { placeBet, settle, toast } = useStore();
  const [phase, setPhase] = useState<Phase>('wait');
  const [mult, setMult] = useState(1);
  const [left, setLeft] = useState(WAIT);
  const [bet, setBet] = useState(10);
  const [auto, setAuto] = useState(2);
  const [mine, setMine] = useState<{ bet: number; out?: number; next?: boolean } | null>(null);
  const [hist, setHist] = useState<number[]>([1.94, 3.7, 1.2, 4.6, 1.0, 2.5, 14, 1.05]);
  const [bots, setBots] = useState<Bot[]>([]);
  const cvs = useRef<HTMLCanvasElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const st = useRef({ phase: 'wait' as Phase, t0: 0, cp: 2, mine: null as typeof mine, auto: 2 });
  st.current.mine = mine; st.current.auto = auto;

  // game loop
  useEffect(() => {
    let raf = 0; let waitStart = performance.now();
    const newBots = () => setBots(PLAYERS.slice().sort(() => rand() - 0.5).slice(0, 6).map((p) => ({ ...p, bet: [5, 10, 20, 50, 100][Math.floor(rand() * 5)], at: +(1.1 + rand() * rand() * 6).toFixed(2) })));
    newBots();
    const draw = (m: number, crashed: boolean) => {
      const c = cvs.current; if (!c) return; const ctx = c.getContext('2d')!; const w = c.width, h = c.height;
      ctx.clearRect(0, 0, w, h);
      const maxM = Math.max(2, m * 1.25), span = Math.log(maxM);
      ctx.beginPath(); ctx.moveTo(0, h);
      const steps = 60; const tMax = Math.log(m) / 0.00012;
      let lx = 0, ly = h;
      for (let i = 1; i <= steps; i++) { const t = (tMax * i) / steps; const mm = multAt(t); const x = (i / steps) * w * 0.82; const y = h - (Math.log(mm) / span) * h * 0.85; ctx.lineTo(x, y); lx = x; ly = y; }
      const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#5eead4'); g.addColorStop(1, crashed ? '#ff2b5e' : '#fa61d8');
      ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.shadowColor = crashed ? '#ff2b5e' : '#fa61d8'; ctx.shadowBlur = 20; ctx.stroke();
      ctx.lineTo(w * 0.82, h); ctx.closePath(); const f = ctx.createLinearGradient(0, 0, 0, h); f.addColorStop(0, crashed ? 'rgba(255,43,94,.25)' : 'rgba(250,97,216,.25)'); f.addColorStop(1, 'rgba(250,97,216,0)'); ctx.shadowBlur = 0; ctx.fillStyle = f; ctx.fill();
      if (carRef.current) { const k = c.clientWidth / w; carRef.current.style.left = `${c.offsetLeft + lx * k}px`; carRef.current.style.top = `${c.offsetTop + ly * k}px`; }
    };
    const loop = (now: number) => {
      const s = st.current;
      if (s.phase === 'wait') {
        const l = WAIT - (now - waitStart); setLeft(Math.max(0, l));
        if (l <= 0) { s.phase = 'run'; s.t0 = now; s.cp = crashPoint(); setPhase('run');
          if (s.mine?.next) setMine({ bet: s.mine.bet }); }
      } else if (s.phase === 'run') {
        const m = multAt(now - s.t0);
        if (m >= s.cp) {
          s.phase = 'crash'; setPhase('crash'); setMult(s.cp); draw(s.cp, true); setHist((h) => [s.cp, ...h].slice(0, 12));
          const my = s.mine; if (my && !my.out && !my.next) { settle('crash', my.bet, 0); toast({ kind: 'lose', title: `Crashed at ${s.cp.toFixed(2)}×`, text: 'Cash out earlier next round.' }); }
          if (carRef.current) gsap.fromTo(carRef.current, { x: -6 }, { x: 6, repeat: 5, yoyo: true, duration: 0.05 });
          setTimeout(() => { s.phase = 'wait'; waitStart = performance.now(); setPhase('wait'); setMult(1); draw(1, false); newBots(); setMine((mm) => (mm?.next ? mm : null)); }, 3000);
        } else {
          setMult(m); draw(m, false);
          setBots((b) => b.map((x) => (!x.out && m >= x.at ? { ...x, out: x.at } : x)));
          const my = s.mine; if (my && !my.out && !my.next && s.auto >= 1.01 && m >= s.auto) cash(s.auto);
        }
      }
      raf = requestAnimationFrame(loop);
    };
    const resize = () => { const c = cvs.current; if (c) { c.width = c.clientWidth * devicePixelRatio; c.height = c.clientHeight * devicePixelRatio; } };
    resize(); window.addEventListener('resize', resize);
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cash = (at?: number) => {
    const my = st.current.mine; if (!my || my.out || my.next) return;
    const m = at ?? multAt(performance.now() - st.current.t0);
    const won = settle('crash', my.bet, m);
    const upd = { ...my, out: m }; st.current.mine = upd; setMine(upd);
    toast({ kind: 'win', title: `Cashed out at ${m.toFixed(2)}×`, text: `+${fmt(won)} credits` });
  };
  const action = () => {
    if (phase === 'run' && mine && !mine.out && !mine.next) return cash();
    if (mine) { if (mine.next || phase === 'wait') { setMine(null); useStore.setState((s) => ({ balance: s.balance + mine.bet })); } return; }
    if (!placeBet('crash', bet)) return;
    setMine({ bet, next: phase !== 'wait' });
  };
  const label = phase === 'run' && mine && !mine.out && !mine.next ? `Cash out ${fmt(mine.bet * mult)}` : mine && (mine.next || phase === 'wait') ? 'Cancel bet' : phase === 'wait' ? 'Make a bet' : 'Bet next round';
  const scale = [1, 1.4, 1.8, 2, 2.4, 2.8, 3, 3.4].map((v) => +(v * Math.max(1, mult / 2.6)).toFixed(1)).reverse();

  return (
    <div className="crash">
      <div className="crash-stage">
        <img className="crash-bg" src={img('bg/crash-car.webp')} alt="" />
        <div className="crash-hist">{hist.map((h, i) => <span key={i} className={`ch ${h >= 2 ? 'hi' : ''} ${i === 0 ? 'last' : ''}`}>{h.toFixed(2)}×</span>)}</div>
        <div className="crash-y" aria-hidden="true">{scale.map((v, i) => <span key={i}>{v}x</span>)}</div>
        <canvas ref={cvs} className="crash-cv" aria-hidden="true" />
        <div ref={carRef} className={`crash-rocket ${phase}`}><img src={img('icons/rocket.webp')} alt="" /></div>
        <div className={`crash-m ${phase}`} aria-live="polite">
          {phase === 'wait' ? <><small>Next round in</small><b className="mono">{(left / 1000).toFixed(1)}s</b></> : <><b className="mono">{mult.toFixed(2)}×</b>{phase === 'crash' && <small>Crashed</small>}{mine?.out && <small className="green">You cashed out at {mine.out.toFixed(2)}×</small>}</>}
        </div>
      </div>
      <div className="crash-panel panel">
        <BetInput value={bet} onChange={setBet} disabled={!!mine} />
        <button className={`btn btn-lg crash-go ${phase === 'run' && mine && !mine.out && !mine.next ? 'btn-green' : 'btn-neon'}`} onClick={action} disabled={phase === 'run' && !!mine?.out}>{label}</button>
        <div className="crash-stats">
          <div className="stat"><span className="bet-l">Auto cash out</span><div className="bet-box"><input inputMode="decimal" value={auto} onChange={(e) => setAuto(Number(e.target.value.replace(/[^\d.]/g, '')) || 0)} aria-label="Auto cash out multiplier" /><span className="dim">×</span></div></div>
          <Stat label="Payout on win" value={fmt(bet * Math.max(auto, 1))} accent />
          <Stat label="Chance" value={`${Math.min(99, 97 / Math.max(auto, 1.01)).toFixed(1)}%`} />
        </div>
      </div>
      <div className="crash-bots panel">
        <div className="sec-head"><h3 className="h-sec">Players this round</h3><span className="pill">{bots.length + (mine ? 1 : 0)} in</span></div>
        <table className="table"><tbody>
          {mine && !mine.next && <tr className="me"><td><span className="cell"><Avatar src={useStore.getState().user?.avatar || 'gunman'} size={26} />You</span></td><td className="mono">{fmt(mine.bet)}</td><td className={`mono ${mine.out ? 'green' : ''}`}>{mine.out ? `${mine.out.toFixed(2)}×` : phase === 'crash' ? 'Lost' : '…'}</td></tr>}
          {bots.map((b) => <tr key={b.name}><td><span className="cell"><Avatar src={b.avatar} size={26} />{b.name}</span></td><td className="mono">{fmt(b.bet)}</td><td className={`mono ${b.out ? 'green' : 'dim'}`}>{b.out ? `${b.out.toFixed(2)}×` : phase === 'crash' ? 'Lost' : '…'}</td></tr>)}
        </tbody></table>
      </div>
    </div>
  );
}
