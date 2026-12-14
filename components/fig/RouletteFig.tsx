'use client';
/**
 * Roulette game on top of the Figma roulette frame.
 * The design's wheel numbers (1–34, with repeats) are replaced, as agreed with the designer,
 * by a correct European wheel 0–36 drawn in the same colours; the board gets 0–36 too.
 * Everything else (frame, arrow, chips, buttons, outside bets) is the exported design.
 */
import { useEffect, useRef, useState } from 'react';
import { useStore, rand, fmt } from '@/lib/store';

const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const CX = 958, CY = 523, R_IN = 212, R_OUT = 295, ARROW0 = 57;
const SEG = 360 / 37;
const CHIP_VALUES = [1, 10, 100, 1000, 10000, 100000, 1000000];
const OUTSIDE: Record<string, string> = {
  '1 to 12': 'd1', '13 to 24': 'd2', '25 to 36': 'd3', '1 to 18': 'low', Even: 'even', '19 to 36': 'high', Odd: 'odd',
};

type Key = string; // n:17, d1, low, red ...
const covers = (k: Key, n: number) => {
  if (k.startsWith('n:')) return +k.slice(2) === n;
  if (n === 0) return false;
  return ({ d1: n <= 12, d2: n > 12 && n <= 24, d3: n > 24, low: n <= 18, high: n >= 19, even: n % 2 === 0, odd: n % 2 === 1, red: RED.has(n), black: !RED.has(n) } as Record<string, boolean>)[k] ?? false;
};
const pays = (k: Key) => (k.startsWith('n:') ? 36 : k.startsWith('d') ? 3 : 2);

const pt = (deg: number, r: number) => [CX + r * Math.sin((deg * Math.PI) / 180), CY - r * Math.cos((deg * Math.PI) / 180)];

function Ring({ hit }: { hit: number | null }) {
  return (
    <svg className="rf-ring" width="1920" height="1100" viewBox="0 0 1920 1100" aria-hidden>
      <defs>
        <radialGradient id="rfPink" cx={CX} cy={CY} r={R_OUT} gradientUnits="userSpaceOnUse">
          <stop offset={R_IN / R_OUT} stopColor="#f26ef0" /><stop offset="1" stopColor="#f8b6f7" />
        </radialGradient>
        <radialGradient id="rfDark" cx={CX} cy={CY} r={R_OUT} gradientUnits="userSpaceOnUse">
          <stop offset={R_IN / R_OUT} stopColor="#24175a" /><stop offset="1" stopColor="#3b2584" />
        </radialGradient>
        <radialGradient id="rfZero" cx={CX} cy={CY} r={R_OUT} gradientUnits="userSpaceOnUse">
          <stop offset={R_IN / R_OUT} stopColor="#fb2df2" /><stop offset="1" stopColor="#f4c6f7" />
        </radialGradient>
      </defs>
      {ORDER.map((n, i) => {
        const a0 = i * SEG - SEG / 2, a1 = a0 + SEG;
        const [x0, y0] = pt(a0, R_OUT), [x1, y1] = pt(a1, R_OUT), [x2, y2] = pt(a1, R_IN), [x3, y3] = pt(a0, R_IN);
        const red = RED.has(n);
        const [tx, ty] = pt(i * SEG, (R_IN + R_OUT) / 2);
        return (
          <g key={n} className={hit === n ? 'rf-hit' : undefined}>
            <path d={`M${x0} ${y0} A${R_OUT} ${R_OUT} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${R_IN} ${R_IN} 0 0 0 ${x3} ${y3}Z`}
              fill={n === 0 ? 'url(#rfZero)' : red ? 'url(#rfPink)' : 'url(#rfDark)'} stroke="#1a0f45" strokeWidth="2" />
            <text x={tx} y={ty} transform={`rotate(${i * SEG} ${tx} ${ty})`} textAnchor="middle" dominantBaseline="central"
              className="ff-russo" fontSize="22" fill={n === 0 || red ? '#3a1d78' : '#f5b8f6'}>{n}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function RouletteFig() {
  const { placeBet, settle, toast, balance } = useStore();
  const [bets, setBets] = useState<Record<Key, number>>({});
  const [stake, setStake] = useState(1);
  const [hit, setHit] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [auto, setAuto] = useState(false);
  const rot = useRef(ARROW0);
  const st = useRef({ bets, stake, spinning, auto, balance });
  st.current = { bets, stake, spinning, auto, balance };
  const spinRef = useRef<() => void>(() => {});

  const add = (k: Key, sign = 1) => {
    if (st.current.spinning) return;
    setHit(null);
    setBets((b) => {
      const v = +((b[k] || 0) + sign * st.current.stake).toFixed(2);
      const nb = { ...b };
      if (v > 0) nb[k] = v; else delete nb[k];
      return nb;
    });
  };

  spinRef.current = () => {
    const { bets: bs, spinning: sp } = st.current;
    if (sp) return;
    const total = +Object.values(bs).reduce((a, b) => a + b, 0).toFixed(2);
    if (!total) { toast({ kind: 'info', title: 'Place your chips first', text: 'Pick a chip value, then click numbers or outside bets on the board.' }); setAuto(false); return; }
    if (!placeBet('Roulette', total)) { setAuto(false); return; }
    const n = ORDER[Math.floor(rand() * 37)];
    const target = ORDER.indexOf(n) * SEG;
    const cur = rot.current;
    const next = cur + 360 * 5 + ((((target - cur) % 360) + 360) % 360);
    rot.current = next;
    setSpinning(true); setHit(null);
    const arrow = document.querySelectorAll<HTMLElement>('[data-fig="roulette"] [data-node-id="0:4379"],[data-fig="roulette"] [data-node-id="0:4380"],[data-fig="roulette"] [data-node-id="0:4381"]');
    arrow.forEach((el) => { el.style.transition = 'transform 4.2s cubic-bezier(.12,.62,.1,1)'; el.style.transform = `rotate(${next - ARROW0}deg)`; });
    window.setTimeout(() => {
      const won = Object.entries(bs).reduce((a, [k, v]) => a + (covers(k, n) ? v * pays(k) : 0), 0);
      settle('Roulette', total, won / total);
      setHit(n); setSpinning(false);
      toast(won > 0
        ? { kind: 'win', title: `${n} ${n === 0 ? 'zero' : RED.has(n) ? 'pink' : 'dark'} — you win ${fmt(won)}`, text: `Stake ${fmt(total)}` }
        : { kind: 'lose', title: `${n} ${n === 0 ? 'zero' : RED.has(n) ? 'pink' : 'dark'} — no win`, text: `Stake ${fmt(total)}. Your chips stay on the board.` });
      if (st.current.auto) window.setTimeout(() => st.current.auto && spinRef.current(), 1400);
    }, 4300);
  };

  // wire the exported design nodes
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-fig="roulette"]');
    if (!root) return;
    const q = (id: string) => root.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
    const offs: (() => void)[] = [];
    const on = (el: Element | null, ev: string, fn: (e: Event) => void) => {
      if (!el) return; el.addEventListener(ev, fn); (el as HTMLElement).dataset.fx = '1'; offs.push(() => el.removeEventListener(ev, fn));
    };
    // arrow pivots around the wheel centre
    ['0:4379', '0:4380', '0:4381'].forEach((id) => {
      const el = q(id); if (!el) return;
      const r = el.getBoundingClientRect(), z = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fz')) || 1;
      const inner = root.querySelector<HTMLElement>('.fig-inner')!.getBoundingClientRect();
      const left = (r.left - inner.left) / z, top = (r.top - inner.top) / z;
      el.style.transformOrigin = `${CX - left}px ${CY - top}px`;
    });
    // outside bets
    root.querySelectorAll<HTMLElement>('[data-node-id="0:4157"] > *, [data-node-id="0:4168"] > *').forEach((el, i, all) => {
      const t = el.innerText.trim();
      let k = OUTSIDE[t];
      if (!k) { const empties = [...all].filter((x) => !x.innerText.trim()); k = empties.indexOf(el) === 0 ? 'red' : 'black'; }
      el.dataset.bet = k;
      el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', k === 'red' ? 'Pink numbers' : k === 'black' ? 'Dark numbers' : t);
      on(el, 'click', () => add(k));
      on(el, 'contextmenu', (e) => { e.preventDefault(); add(k, -1); });
    });
    // chips
    root.querySelectorAll<HTMLElement>('[data-node-id="0:4200"] > *').forEach((el, i) => {
      el.setAttribute('role', 'button'); el.setAttribute('aria-label', `Chip ${CHIP_VALUES[i]}`);
      on(el, 'click', () => setStake(CHIP_VALUES[i]));
    });
    // stake buttons
    on(q('0:4242'), 'click', () => setStake(1));
    on(q('0:4245'), 'click', () => setStake((s) => Math.max(0.01, +(s / 2).toFixed(2))));
    on(q('0:4248'), 'click', () => setStake((s) => +(s * 2).toFixed(2)));
    on(q('0:4237'), 'click', () => setStake(Math.max(0.01, Math.floor(st.current.balance))));
    // editable stake
    const inp = q('0:4236');
    if (inp) {
      inp.contentEditable = 'true'; inp.setAttribute('role', 'textbox'); inp.setAttribute('aria-label', 'Chip value'); inp.inputMode = 'decimal';
      on(inp, 'blur', () => { const v = parseFloat(inp.innerText.replace(',', '.')); setStake(v > 0 ? +v.toFixed(2) : 1); });
      on(inp, 'keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter') { e.preventDefault(); inp.blur(); } });
    }
    on(q('0:4251'), 'click', () => spinRef.current());
    on(q('0:4186'), 'click', () => setAuto((a) => !a));
    return () => offs.forEach((f) => f());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // reflect state on design nodes
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-fig="roulette"]');
    if (!root) return;
    root.querySelectorAll<HTMLElement>('[data-bet]').forEach((el) => {
      const v = bets[el.dataset.bet!];
      el.classList.toggle('rf-on', !!v);
      if (v) el.dataset.stake = fmt(v); else delete el.dataset.stake;
      el.classList.toggle('rf-win', hit !== null && covers(el.dataset.bet!, hit));
    });
    root.querySelectorAll<HTMLElement>('[data-node-id="0:4200"] > *').forEach((el, i) => el.classList.toggle('rf-chip-on', CHIP_VALUES[i] === stake));
    const inp = root.querySelector<HTMLElement>('[data-node-id="0:4236"]');
    if (inp && document.activeElement !== inp) inp.innerText = String(stake);
    root.classList.toggle('rf-auto', auto);
    root.classList.toggle('rf-busy', spinning);
  }, [bets, stake, hit, auto, spinning]);

  const total = Object.values(bets).reduce((a, b) => a + b, 0);
  // board: 0 + two rows of 18, same cell style as the design
  const CELL = 78, GAP = 12.44, ROW1 = 1109.54, ROW2 = 1218.46, LEFT = 133.6, H = 84.718;
  return (
    <>
      <Ring hit={hit} />
      {hit !== null && <div className="rf-result ff-russo" style={{ left: CX, top: CY + 120 }}><span className={hit === 0 ? 'z' : RED.has(hit) ? 'p' : 'd'}>{hit}</span></div>}
      <div className="rf-board" role="group" aria-label="Numbers">
        <button className={`rf-cell z${bets['n:0'] ? ' rf-on' : ''}${hit === 0 ? ' rf-win' : ''}`} data-stake={bets['n:0'] ? fmt(bets['n:0']) : undefined}
          style={{ left: LEFT, top: ROW1, width: CELL, height: ROW2 - ROW1 + H }} onClick={() => add('n:0')} onContextMenu={(e) => { e.preventDefault(); add('n:0', -1); }}>0</button>
        {Array.from({ length: 36 }, (_, i) => {
          const n = i + 1, row = n <= 18 ? 0 : 1, col = row ? n - 19 : n - 1;
          const k = `n:${n}`;
          return (
            <button key={n} className={`rf-cell ${RED.has(n) ? 'p' : 'd'}${bets[k] ? ' rf-on' : ''}${hit === n ? ' rf-win' : ''}`} data-stake={bets[k] ? fmt(bets[k]) : undefined}
              style={{ left: LEFT + (col + 1) * (CELL + GAP), top: row ? ROW2 : ROW1, width: CELL, height: H }}
              onClick={() => add(k)} onContextMenu={(e) => { e.preventDefault(); add(k, -1); }}>{n}</button>
          );
        })}
      </div>
      <div className="rf-total ff-russo" style={{ left: 134, top: 1530 }}>
        {total ? <>On the board: {fmt(total)} · <button onClick={() => !spinning && setBets({})}>Clear</button></> : 'Pick a chip, then click the board. Right-click removes a chip.'}
      </div>
    </>
  );
}
