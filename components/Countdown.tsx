'use client';
import { useEffect, useState } from 'react';
const nextSunday = () => { const d = new Date(); d.setDate(d.getDate() + ((7 - d.getDay()) % 7)); d.setHours(23, 59, 59, 0); if (d.getTime() < Date.now()) d.setDate(d.getDate() + 7); return d.getTime(); };
export default function Countdown({ to, small }: { to?: number; small?: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const target = to ?? nextSunday();
  const left = Math.max(0, target - (now ?? target - 0));
  const parts = [['Days', Math.floor(left / 864e5)], ['Hours', Math.floor(left / 36e5) % 24], ['Minutes', Math.floor(left / 6e4) % 60], ['Seconds', Math.floor(left / 1e3) % 60]] as const;
  return (
    <div className={`cd ${small ? 'cd-s' : ''}`} role="timer" aria-label="Time left">
      {parts.map(([l, v], i) => <div key={l} className="cd-u">{i > 0 && <span className="cd-sep">:</span>}<div className="cd-b"><b className="mono">{now === null ? '--' : String(v).padStart(2, '0')}</b><small>{l}</small></div></div>)}
    </div>
  );
}
