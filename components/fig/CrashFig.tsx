'use client';
/** Crash game wired onto the exported Figma crash frame. */
import { useEffect, useRef } from 'react';
import { useStore, rand, fmt } from '@/lib/store';

const crashPoint = () => {
  // 3% house edge, classic crash distribution
  const r = rand();
  return Math.max(1, Math.floor((0.97 / (1 - r)) * 100) / 100);
};

export default function CrashFig() {
  const { placeBet, settle, toast } = useStore();
  const S = useRef({ stake: 0.01, state: 'idle' as 'idle' | 'run' | 'done', mult: 1.94, crash: 1, bet: 0, t0: 0, raf: 0, hist: [0.25, 1.2, 2.5, 3.7, 4.6, 5.0, 14.0] });

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-fig="crash"]');
    if (!root) return;
    const q = (id: string) => root.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
    const s = S.current;
    const big = q('0:4581'), btnText = q('0:4564'), inp = q('0:4538');
    const income = q('0:4572'), pay = q('0:4576'), chance = q('0:4580');
    const offs: (() => void)[] = [];
    const on = (el: HTMLElement | null, ev: string, fn: (e: Event) => void, label?: string) => {
      if (!el) return; el.addEventListener(ev, fn); el.dataset.fx = '1';
      if (label) { el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', label); }
      offs.push(() => el.removeEventListener(ev, fn));
    };
    const show = () => {
      if (inp && document.activeElement !== inp) inp.innerText = fmt(s.stake);
      if (pay) pay.innerText = fmt(s.state === 'run' ? s.bet : s.stake);
      if (income) income.innerText = fmt((s.state === 'run' ? s.bet : s.stake) * s.mult);
      if (chance) chance.innerText = `${Math.min(99, 97 / Math.max(1.01, s.mult)).toFixed(2)}%`;
      if (big) big.innerText = `${s.mult.toFixed(2)}x`;
      if (btnText) btnText.innerText = s.state === 'run' ? 'CASH OUT' : 'MAKE A BET';
      root.classList.toggle('cf-run', s.state === 'run');
      root.classList.toggle('cf-bust', s.state === 'done');
      root.querySelectorAll<HTMLElement>('[data-node-id="0:4519"] > * p').forEach((p, i) => { const v = s.hist[i]; if (v !== undefined) p.innerText = `${v.toFixed(v >= 10 ? 2 : 1)}x`; });
    };
    const end = (cashed: boolean) => {
      cancelAnimationFrame(s.raf);
      if (cashed) {
        const won = settle('Crash', s.bet, s.mult);
        toast({ kind: 'win', title: `Cashed out at ${s.mult.toFixed(2)}x`, text: `You win ${fmt(won)}` });
        // the round keeps flying until it crashes, like a real crash game
        const fly = () => {
          const m = Math.floor(Math.exp(0.00012 * (performance.now() - s.t0)) * 100) / 100;
          if (m >= s.crash) { s.mult = s.crash; s.state = 'done'; s.hist = [s.crash, ...s.hist].slice(0, 7); show(); return; }
          if (big) big.innerText = `${m.toFixed(2)}x`;
          s.raf = requestAnimationFrame(fly);
        };
        s.state = 'idle'; show(); s.raf = requestAnimationFrame(fly);
        return;
      }
      settle('Crash', s.bet, 0);
      s.mult = s.crash; s.state = 'done'; s.hist = [s.crash, ...s.hist].slice(0, 7); show();
      toast({ kind: 'lose', title: `Crashed at ${s.crash.toFixed(2)}x`, text: `Stake ${fmt(s.bet)} lost. Cash out earlier next time.` });
    };
    const tick = () => {
      const m = Math.floor(Math.exp(0.00012 * (performance.now() - s.t0)) * 100) / 100;
      if (m >= s.crash) { end(false); return; }
      s.mult = m; show();
      s.raf = requestAnimationFrame(tick);
    };
    const go = () => {
      if (s.state === 'run') { end(true); return; }
      cancelAnimationFrame(s.raf);
      if (!placeBet('Crash', s.stake)) return;
      s.bet = s.stake; s.crash = crashPoint(); s.mult = 1; s.t0 = performance.now(); s.state = 'run';
      show(); s.raf = requestAnimationFrame(tick);
    };
    on(q('0:4560'), 'click', go, 'Make a bet');
    on(q('0:4551'), 'click', () => { s.stake = 0.01; show(); }, 'Minimum');
    on(q('0:4554'), 'click', () => { s.stake = Math.max(0.01, +(s.stake / 2).toFixed(2)); show(); }, 'Half');
    on(q('0:4557'), 'click', () => { s.stake = +(s.stake * 2).toFixed(2); show(); }, 'Double');
    on(q('0:4546'), 'click', () => { s.stake = Math.max(0.01, Math.floor(useStore.getState().balance)); show(); }, 'Maximum');
    if (inp) {
      inp.contentEditable = 'true'; inp.setAttribute('role', 'textbox'); inp.setAttribute('aria-label', 'Bet size'); inp.inputMode = 'decimal';
      on(inp, 'blur', () => { const v = parseFloat(inp.innerText.replace(/,/g, '')); s.stake = v > 0 ? +v.toFixed(2) : 1; show(); });
      on(inp, 'keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') { e.preventDefault(); inp.blur(); } });
    }
    const key = (e: KeyboardEvent) => { if (e.code === 'Space' && document.activeElement === document.body) { e.preventDefault(); go(); } };
    window.addEventListener('keydown', key);
    return () => { offs.forEach((f) => f()); window.removeEventListener('keydown', key); cancelAnimationFrame(s.raf); };
  }, [placeBet, settle, toast]);

  return null;
}
