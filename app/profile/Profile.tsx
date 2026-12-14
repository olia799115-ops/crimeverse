'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore, fmt } from '@/lib/store';
import { AVATARS, GAMES } from '@/lib/data';
import { img } from '@/lib/asset';
import Avatar from '@/components/Avatar';
import Icon from '@/components/Icon';
import GameCard from '@/components/GameCard';

const LEVELS = [{ n: 'Street', xp: 0 }, { n: 'Hustler', xp: 500 }, { n: 'Boss', xp: 2000 }, { n: 'Kingpin', xp: 6000 }, { n: 'Legend', xp: 15000 }];
const TABS = [['overview', 'Overview'], ['history', 'Bet history'], ['favorites', 'Favourites'], ['settings', 'Settings']] as const;

export default function Profile() {
  const s = useStore();
  const sp = useSearchParams();
  const [m, setM] = useState(false); useEffect(() => setM(true), []);
  const [tab, setTab] = useState<string>(sp.get('tab') || 'overview');
  useEffect(() => { if (sp.get('tab')) setTab(sp.get('tab')!); }, [sp]);
  const stats = useMemo(() => {
    const wag = s.bets.reduce((a, b) => a + b.bet, 0), pay = s.bets.reduce((a, b) => a + b.payout, 0);
    const wins = s.bets.filter((b) => b.payout > b.bet).length; const best = s.bets.reduce((a, b) => Math.max(a, b.mult), 0);
    const byGame: Record<string, number> = {}; s.bets.forEach((b) => (byGame[b.game] = (byGame[b.game] || 0) + 1));
    return { wag, pay, wins, best, byGame, days: Array.from({ length: 7 }, (_, i) => { const d0 = new Date(); d0.setHours(0, 0, 0, 0); const from = d0.getTime() - (6 - i) * 864e5; return s.bets.filter((b) => b.time >= from && b.time < from + 864e5).reduce((a, b) => a + b.payout - b.bet, 0); }) };
  }, [s.bets]);
  if (!m) return <div className="wrap page"><div className="skel" style={{ height: 520, marginTop: 30 }} /></div>;
  if (!s.user) return (
    <div className="wrap page"><div className="gate panel"><img src={img('art/girl-glam.webp')} alt="" className="gate-ava" /><h1 className="h-sec">Your profile lives here</h1><p className="muted">Sign up to track your level, bets and favourite games.</p>
      <div className="gate-cta"><button className="btn btn-neon" onClick={() => s.openModal('signup')}>Create account</button><button className="btn btn-ghost" onClick={() => s.openModal('login')}>Log in</button></div></div></div>
  );
  const li = LEVELS.findLastIndex((l) => s.xp >= l.xp); const lv = LEVELS[li], nx = LEVELS[li + 1];
  const pct = nx ? ((s.xp - lv.xp) / (nx.xp - lv.xp)) * 100 : 100;
  const max = Math.max(1, ...stats.days.map(Math.abs));
  const gname = (g: string) => GAMES.find((x) => x.slug === g)?.title || g[0].toUpperCase() + g.slice(1);
  return (
    <div className="wrap page">
      <section className="prof-head panel panel-glow">
        <img className="ph-bg" src={img('bg/city-blue.webp')} alt="" />
        <Avatar src={s.user.avatar} size={104} />
        <div className="ph-id"><span className="eyebrow">{lv.n} · level {li + 1}</span><h1 className="h-sec">{s.user.name}</h1><span className="dim">{s.user.wallet || s.user.email} · joined {new Date(s.user.joined).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span>
          <div className="xp"><div className="xp-bar"><i style={{ width: `${pct}%` }} /></div><small className="dim">{nx ? `${s.xp.toLocaleString()} / ${nx.xp.toLocaleString()} XP to ${nx.n}` : 'Max level'}</small></div></div>
        <div className="ph-bal"><span className="dim">Balance</span><b className="mono">{fmt(s.balance)}</b><div><Link href="/bank" className="btn btn-neon btn-sm">Deposit</Link><Link href="/bank" className="btn btn-ghost btn-sm">Withdraw</Link></div></div>
      </section>
      <div className="tabs prof-tabs">{TABS.map(([k, l]) => <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>)}</div>

      {tab === 'overview' && (
        <div className="prof-grid">
          <div className="kpis">
            {[['Total wagered', fmt(stats.wag)], ['Total paid out', fmt(stats.pay)], ['Bets won', `${stats.wins} / ${s.bets.length}`], ['Best multiplier', `${stats.best.toFixed(2)}×`]].map(([k, v]) => <div key={k} className="kpi panel"><span className="dim">{k}</span><b className="mono">{v}</b></div>)}
          </div>
          <div className="panel chart"><div className="sec-head"><h2 className="h-sec">Profit, last 7 days</h2></div>
            <div className="bars">{stats.days.map((d, i) => <div key={i} className="bar-c"><div className={`bar ${d >= 0 ? 'up' : 'dn'}`} style={{ height: `${(Math.abs(d) / max) * 100}%` }} title={fmt(d)} /><small className="dim">{new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString('en-GB', { weekday: 'short' })}</small></div>)}</div></div>
          <div className="panel levels"><h2 className="h-sec">VIP levels</h2>
            {LEVELS.map((l, i) => <div key={l.n} className={`lvl ${i <= li ? 'on' : ''}`}><span className="lvl-n">{i + 1}</span><b>{l.n}</b><small className="dim">{l.xp.toLocaleString()} XP</small>{i <= li && <Icon name="check" size={16} />}</div>)}</div>
          <div className="panel fav-games"><h2 className="h-sec">Most played</h2>
            {Object.keys(stats.byGame).length ? Object.entries(stats.byGame).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([g, n]) => <div key={g} className="mp"><b>{gname(g)}</b><span className="dim">{n} bets</span></div>) : <p className="muted">Play a game and your stats appear here. <Link href="/lobby" className="pink">Open lobby</Link></p>}</div>
        </div>
      )}
      {tab === 'history' && (
        <div className="panel" style={{ padding: 16, marginTop: 20 }}>
          {s.bets.length ? <div className="tbl-wrap"><table className="table"><thead><tr><th>Game</th><th>Time</th><th>Bet</th><th>Multiplier</th><th>Payout</th></tr></thead><tbody>
            {s.bets.map((b) => <tr key={b.id}><td>{gname(b.game)}</td><td className="dim">{new Date(b.time).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</td><td className="mono">{fmt(b.bet)}</td><td className={`mono ${b.mult >= 1 ? 'green' : 'dim'}`}>{b.mult.toFixed(2)}×</td><td className={`mono ${b.payout > b.bet ? 'green' : ''}`}>{fmt(b.payout)}</td></tr>)}
          </tbody></table></div> : <div className="empty"><b>No bets yet</b><p className="muted">Your last 100 bets show up here.</p><Link href="/lobby" className="btn btn-ghost btn-sm">Find a game</Link></div>}
        </div>
      )}
      {tab === 'favorites' && (
        <div style={{ marginTop: 20 }}>{s.favorites.length ? <div className="grid-games">{GAMES.filter((g) => s.favorites.includes(g.slug)).map((g) => <GameCard key={g.slug} g={g} />)}</div> : <div className="empty panel"><b>No favourites yet</b><p className="muted">Tap the heart on any game card.</p><Link href="/lobby" className="btn btn-ghost btn-sm">Open lobby</Link></div>}</div>
      )}
      {tab === 'settings' && <Settings />}
    </div>
  );
}

function Settings() {
  const s = useStore();
  const [name, setName] = useState(s.user!.name);
  const [limit, setLimit] = useState(s.depositLimit);
  return (
    <div className="settings">
      <div className="panel set-card"><h2 className="h-sec">Account</h2>
        <div className="field"><label htmlFor="st-n">Nickname</label><input id="st-n" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="field"><label>Character</label><div className="ava-pick">{AVATARS.map((a) => <button key={a} className={s.user!.avatar === a ? 'on' : ''} onClick={() => useStore.setState({ user: { ...s.user!, avatar: a } })} aria-label={a}><Avatar src={a} size={46} /></button>)}</div></div>
        <button className="btn btn-neon btn-sm" onClick={() => { if (name.trim().length >= 3) { useStore.setState({ user: { ...s.user!, name: name.trim() } }); s.toast({ kind: 'info', title: 'Profile saved' }); } else s.toast({ kind: 'error', title: 'Nickname needs 3+ characters' }); }}>Save changes</button>
      </div>
      <div className="panel set-card"><h2 className="h-sec">Responsible gaming</h2>
        <div className="field"><label htmlFor="st-l">Deposit limit per transaction</label><input id="st-l" className="input" inputMode="numeric" value={limit} onChange={(e) => setLimit(Number(e.target.value.replace(/\D/g, '')) || 0)} /><span className="hint">Lower limits apply at once. This is a demo setting.</span></div>
        <button className="btn btn-ghost btn-sm" onClick={() => { s.setLimit(limit); s.toast({ kind: 'info', title: 'Limit updated', text: fmt(limit) }); }}>Save limit</button>
        <hr />
        <div className="set-row"><div><b>Reset demo wallet</b><small className="dim">Back to 1,000 credits, history cleared.</small></div><button className="btn btn-dark btn-sm" onClick={() => { s.resetWallet(); s.toast({ kind: 'info', title: 'Wallet reset' }); }}>Reset</button></div>
        <div className="set-row"><div><b>Log out</b><small className="dim">Your demo data stays on this device.</small></div><button className="btn btn-dark btn-sm" onClick={s.logOut}>Log out</button></div>
      </div>
    </div>
  );
}
