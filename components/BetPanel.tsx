'use client';
import { useStore, fmt } from '@/lib/store';
import Coin from './Coin';

export function BetInput({ value, onChange, disabled, label = 'Bet size' }: { value: number; onChange: (n: number) => void; disabled?: boolean; label?: string }) {
  const balance = useStore((s) => s.balance);
  const set = (n: number) => onChange(Math.max(0, +n.toFixed(2)));
  return (
    <div className="bet-in">
      <label className="bet-l">{label}</label>
      <div className={`bet-box ${disabled ? 'dis' : ''}`}>
        <Coin size={22} />
        <input inputMode="decimal" value={value} disabled={disabled} aria-label={label}
          onChange={(e) => set(Number(e.target.value.replace(/[^\d.]/g, '')) || 0)} />
        <div className="bet-q">
          <button disabled={disabled} onClick={() => set(1)}>Min</button>
          <button disabled={disabled} onClick={() => set(value / 2)}>½</button>
          <button disabled={disabled} onClick={() => set(value * 2)}>2×</button>
          <button disabled={disabled} onClick={() => set(Math.min(balance, 1000))}>Max</button>
        </div>
      </div>
    </div>
  );
}

export function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return <div className="stat"><span className="bet-l">{label}</span><div className={`stat-v mono ${accent ? 'green' : ''}`}>{value}</div></div>;
}

export function GameShell({ title, children, side, bg }: { title: string; children: React.ReactNode; side?: React.ReactNode; bg?: string }) {
  return (
    <div className="gshell" style={bg ? { ['--gbg' as string]: `url(${bg})` } : undefined}>
      <div className="gshell-stage">{children}</div>
      {side}
      <span className="sr-only">{title}</span>
    </div>
  );
}

export const money = (n: number) => fmt(n);
