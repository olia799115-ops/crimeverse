'use client';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { useStore, fmt } from '@/lib/store';
import { AVATARS, GAMES, ORIGINALS, PROVIDERS } from '@/lib/data';
import { img } from '@/lib/asset';
import Icon from './Icon';
import Avatar from './Avatar';
import Coin from './Coin';

function Shell({ title, sub, children, wide, art }: { title: string; sub?: string; children: React.ReactNode; wide?: boolean; art?: string }) {
  const { closeModal } = useStore();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    gsap.fromTo(el, { y: 30, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' });
    const prev = document.activeElement as HTMLElement | null;
    (el.querySelector('input,button:not(.m-x)') as HTMLElement | null)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Tab') {
        const f = Array.from(el.querySelectorAll<HTMLElement>('a,button,input,select')).filter((x) => !x.hasAttribute('disabled'));
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [closeModal]);
  return (
    <div className={`modal ${wide ? 'modal-w' : ''} ${art ? 'modal-art' : ''}`} ref={ref} role="dialog" aria-modal="true" aria-label={title}>
      {art && <div className="m-art"><img src={img(`bg/sunset-road.webp`)} alt="" className="m-art-bg" /><img src={img(`art/${art}.webp`)} alt="" className="m-art-char" /><div className="m-art-copy"><b className="display">Welcome to the Crimeverse</b><span>Gear up. Play big. No rules.</span></div></div>}
      <div className="m-body">
        <button className="icon-btn m-x" onClick={closeModal} aria-label="Close"><Icon name="close" /></button>
        <h2 className="h-sec">{title}</h2>
        {sub && <p className="muted m-sub">{sub}</p>}
        {children}
      </div>
    </div>
  );
}

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function Signup() {
  const { signUp, openModal } = useStore();
  const [f, setF] = useState({ name: '', email: '', pass: '', age: false });
  const [ava, setAva] = useState(AVATARS[0]);
  const [touched, setT] = useState<Record<string, boolean>>({});
  const [sent, setSent] = useState(false);
  const err = {
    name: f.name.trim().length < 3 ? 'Use at least 3 characters' : '',
    email: !emailOk(f.email) ? 'Enter a valid email, like name@mail.com' : '',
    pass: f.pass.length < 8 ? 'Use at least 8 characters' : '',
    age: !f.age ? 'Confirm you are 18 or older' : '',
  };
  const show = (k: keyof typeof err) => (touched[k] || sent) && err[k];
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setSent(true);
    if (Object.values(err).some(Boolean)) return;
    signUp({ name: f.name.trim(), email: f.email.trim(), avatar: ava });
  };
  return (
    <Shell title="Create account" sub="Get 1,000 demo credits to play every game." art="girl-cap">
      <form className="m-form" onSubmit={submit} noValidate>
        <div className="field"><label htmlFor="su-n">Nickname</label>
          <input id="su-n" className={`input ${show('name') ? 'err' : ''}`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} onBlur={() => setT({ ...touched, name: true })} autoComplete="nickname" />
          {show('name') && <span className="error">{err.name}</span>}</div>
        <div className="field"><label htmlFor="su-e">Email</label>
          <input id="su-e" type="email" className={`input ${show('email') ? 'err' : ''}`} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} onBlur={() => setT({ ...touched, email: true })} autoComplete="email" />
          {show('email') && <span className="error">{err.email}</span>}</div>
        <div className="field"><label htmlFor="su-p">Password</label>
          <input id="su-p" type="password" className={`input ${show('pass') ? 'err' : ''}`} value={f.pass} onChange={(e) => setF({ ...f, pass: e.target.value })} onBlur={() => setT({ ...touched, pass: true })} autoComplete="new-password" />
          {show('pass') ? <span className="error">{err.pass}</span> : <span className="hint">At least 8 characters</span>}</div>
        <div className="field"><label>Pick your character</label>
          <div className="ava-pick">{AVATARS.slice(0, 6).map((a) => <button type="button" key={a} className={a === ava ? 'on' : ''} onClick={() => setAva(a)} aria-label={`Avatar ${a}`}><Avatar src={a} size={46} /></button>)}</div></div>
        <label className={`check ${show('age') ? 'err' : ''}`}><input type="checkbox" checked={f.age} onChange={(e) => setF({ ...f, age: e.target.checked })} /><span>I am 18+ and accept the <Link href="/info/terms">terms</Link></span></label>
        <button className="btn btn-neon btn-block" type="submit">Create account</button>
        <p className="m-alt muted">Already a member? <button type="button" className="pink" onClick={() => openModal('login')}>Log in</button></p>
        <div className="m-or"><span>or</span></div>
        <button type="button" className="btn btn-dark btn-block" onClick={() => openModal('wallet')}><Icon name="wallet" size={18} />Continue with crypto wallet</button>
      </form>
    </Shell>
  );
}

function Login() {
  const { signUp, openModal, user } = useStore();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const eErr = !emailOk(email) ? 'Enter a valid email' : '';
  const pErr = pass.length < 8 ? 'Password has at least 8 characters' : '';
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setSent(true);
    if (eErr || pErr) return;
    setLoading(true);
    setTimeout(() => {
      const name = user && user.email === email ? user.name : email.split('@')[0].slice(0, 14);
      signUp({ name, email, avatar: user?.avatar || AVATARS[1] });
    }, 700);
  };
  return (
    <Shell title="Log in" sub="Welcome back to the streets." art="girl-pink">
      <form className="m-form" onSubmit={submit} noValidate>
        <div className="field"><label htmlFor="li-e">Email</label>
          <input id="li-e" type="email" className={`input ${sent && eErr ? 'err' : ''}`} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          {sent && eErr && <span className="error">{eErr}</span>}</div>
        <div className="field"><label htmlFor="li-p">Password</label>
          <input id="li-p" type="password" className={`input ${sent && pErr ? 'err' : ''}`} value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" />
          {sent && pErr && <span className="error">{pErr}</span>}</div>
        <div className="m-row"><label className="check"><input type="checkbox" defaultChecked /><span>Remember me</span></label><button type="button" className="dim" onClick={() => useStore.getState().toast({ kind: 'info', title: 'Reset link sent', text: 'Demo: check your inbox.' })}>Forgot password?</button></div>
        <button className="btn btn-neon btn-block" type="submit" disabled={loading}>{loading ? <span className="spin" /> : 'Log in'}</button>
        <div className="m-or"><span>or</span></div>
        <button type="button" className="btn btn-dark btn-block" onClick={() => openModal('wallet')}><Icon name="wallet" size={18} />Connect crypto wallet</button>
        <p className="m-alt muted">New here? <button type="button" className="pink" onClick={() => openModal('signup')}>Create account</button></p>
      </form>
    </Shell>
  );
}

const WALLETS = [
  { id: 'MetaMask', note: 'Browser extension', c: '#f6851b' },
  { id: 'WalletConnect', note: 'Scan with a mobile wallet', c: '#3b99fc' },
  { id: 'Coinbase Wallet', note: 'App or extension', c: '#0052ff' },
  { id: 'Trust Wallet', note: 'Mobile app', c: '#3375bb' },
];
function Wallet() {
  const { user, signUp, connectWallet } = useStore();
  const [busy, setBusy] = useState<string | null>(null);
  const go = (w: string) => {
    setBusy(w);
    setTimeout(() => {
      const addr = '0x' + Math.random().toString(16).slice(2, 6) + '…' + Math.random().toString(16).slice(2, 6);
      if (!user) signUp({ name: 'Player' + Math.floor(Math.random() * 900 + 100), email: addr, avatar: AVATARS[Math.floor(Math.random() * 6)], wallet: addr });
      connectWallet(`${w} ${addr}`);
    }, 1300);
  };
  return (
    <Shell title="Connect wallet" sub="Demo connection: no wallet is accessed and nothing is signed.">
      <div className="wallets">
        {WALLETS.map((w) => (
          <button key={w.id} className="wallet" onClick={() => go(w.id)} disabled={!!busy}>
            <span className="w-ic" style={{ background: w.c }}>{w.id[0]}</span>
            <span><b>{w.id}</b><small className="dim">{w.note}</small></span>
            {busy === w.id ? <span className="spin" /> : <Icon name="right" size={16} />}
          </button>
        ))}
      </div>
      <p className="dim m-fine">By connecting you confirm you are 18+ and accept the terms.</p>
    </Shell>
  );
}

const COINS = ['BTC', 'ETH', 'USDT', 'SOL'];
function Deposit() {
  const { addTx, closeModal, depositLimit, toast, user, openModal } = useStore();
  const [amt, setAmt] = useState(250);
  const [coin, setCoin] = useState('BTC');
  const [step, setStep] = useState<'form' | 'wait' | 'done'>('form');
  useEffect(() => { if (!user) openModal('signup'); }, [user, openModal]);
  const over = amt > depositLimit;
  const pay = () => {
    if (over || amt <= 0) return;
    setStep('wait');
    setTimeout(() => { addTx('deposit', amt, coin); setStep('done'); toast({ kind: 'win', title: 'Deposit confirmed', text: `+${fmt(amt)} demo credits` }); }, 1500);
  };
  return (
    <Shell title="Deposit" sub="Top up your demo wallet. No real crypto moves.">
      {step === 'done' ? (
        <div className="m-done"><div className="m-ok"><Icon name="check" size={34} stroke={2.6} /></div><b>+{fmt(amt)} credits added</b><button className="btn btn-neon btn-block" onClick={closeModal}>Back to games</button></div>
      ) : (
        <div className="m-form">
          <div className="seg">{COINS.map((c) => <button key={c} className={c === coin ? 'on' : ''} onClick={() => setCoin(c)}>{c}</button>)}</div>
          <div className="field"><label htmlFor="dp-a">Amount (demo credits)</label>
            <div className="amt-in"><Coin /><input id="dp-a" className={`input ${over ? 'err' : ''}`} inputMode="decimal" value={amt} onChange={(e) => setAmt(Math.max(0, Number(e.target.value.replace(/[^\d.]/g, '')) || 0))} /></div>
            {over ? <span className="error">Your deposit limit is {fmt(depositLimit)}. Change it in profile settings.</span> : <span className="hint">Limit per deposit: {fmt(depositLimit)}</span>}</div>
          <div className="presets">{[100, 250, 500, 1000].map((p) => <button key={p} className={p === amt ? 'on' : ''} onClick={() => setAmt(p)}>{p}</button>)}</div>
          <div className="addr"><div className="qr" aria-hidden="true">{Array.from({ length: 64 }, (_, i) => <i key={i} style={{ opacity: (i * 7919) % 3 ? 1 : 0.1 }} />)}</div><div><span className="dim">Demo {coin} address</span><code>bc1q-crime-verse-demo-7x2k</code></div></div>
          <button className="btn btn-neon btn-block" onClick={pay} disabled={step === 'wait' || over || !amt}>{step === 'wait' ? <><span className="spin" />Confirming</> : `Deposit ${fmt(amt)}`}</button>
          <Link href="/bank" className="m-alt muted" onClick={closeModal}>Open Bank for withdrawals and history</Link>
        </div>
      )}
    </Shell>
  );
}

function Search() {
  const { closeModal } = useStore();
  const [q, setQ] = useState('');
  const router = useRouter();
  const res = useMemo(() => {
    const s = q.trim().toLowerCase();
    const games = GAMES.map((g) => ({ title: g.title, href: `/game/${g.slug}`, thumb: `games/${g.slug}.webp`, sub: PROVIDERS.find((p) => p.id === g.provider)?.name || '' }));
    const orig = ORIGINALS.map((o) => ({ title: o.title, href: o.href, thumb: `icons/${o.icon}.webp`, sub: 'Crimeverse original' }));
    const all = [...orig, ...games];
    return s ? all.filter((x) => x.title.toLowerCase().includes(s) || x.sub.toLowerCase().includes(s)) : all.slice(0, 8);
  }, [q]);
  return (
    <div className="search" role="dialog" aria-modal="true" aria-label="Search games">
      <div className="search-bar wrap">
        <Icon name="search" size={22} />
        <input autoFocus placeholder="Search games or providers" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Escape') closeModal(); if (e.key === 'Enter' && res[0]) { router.push(res[0].href); closeModal(); } }} aria-label="Search games" />
        <button className="icon-btn" onClick={closeModal} aria-label="Close search"><Icon name="close" /></button>
      </div>
      <div className="wrap search-res">
        <span className="eyebrow">{q ? `${res.length} result${res.length === 1 ? '' : 's'}` : 'Popular right now'}</span>
        {res.length ? (
          <div className="search-grid">
            {res.map((r) => <Link key={r.href} href={r.href} onClick={closeModal} className="s-item"><img src={img(r.thumb)} alt="" /><span><b>{r.title}</b><small className="dim">{r.sub}</small></span></Link>)}
          </div>
        ) : (
          <div className="empty"><img src={img('art/girl-glam.webp')} alt="" /><b>No games match “{q}”</b><p className="muted">Check the spelling or browse the full lobby.</p><Link href="/lobby" className="btn btn-ghost btn-sm" onClick={closeModal}>Open lobby</Link></div>
        )}
      </div>
    </div>
  );
}

function Notifications() {
  const items = [
    { t: 'Daily wheel is ready', d: 'Your free spin is waiting.', h: '/wheel', i: 'star' },
    { t: 'Crime Kings tournament', d: 'The weekly race ends Sunday 23:59.', h: '/tournament', i: 'trophy' },
    { t: 'New game: Hack Runner X', d: 'Fresh from Play’n GO.', h: '/game/hack-runner-x', i: 'flame' },
  ];
  const { closeModal } = useStore();
  return (
    <Shell title="Notifications">
      <div className="notes">{items.map((n) => <Link key={n.t} href={n.h} onClick={closeModal} className="note"><span className="note-ic"><Icon name={n.i} size={18} /></span><span><b>{n.t}</b><small className="muted">{n.d}</small></span></Link>)}</div>
    </Shell>
  );
}

export function Toasts() {
  const { toasts, dismiss } = useStore();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.kind}`} onClick={() => dismiss(t.id)}>
          <Icon name={t.kind === 'win' ? 'star' : t.kind === 'error' ? 'info' : t.kind === 'lose' ? 'flame' : 'check'} size={20} />
          <div><b>{t.title}</b>{t.text && <span>{t.text}</span>}</div>
        </div>
      ))}
    </div>
  );
}

export default function Modals() {
  const { modal, closeModal } = useStore();
  useEffect(() => {
    document.body.classList.toggle('no-scroll', !!modal);
  }, [modal]);
  if (!modal || modal === 'menu') return null;
  if (modal === 'search') return <Search />;
  return (
    <div className="m-wrap">
      <div className="m-bg" onClick={closeModal} />
      {modal === 'signup' && <Signup />}
      {modal === 'login' && <Login />}
      {modal === 'wallet' && <Wallet />}
      {modal === 'deposit' && <Deposit />}
      {modal === 'notifications' && <Notifications />}
    </div>
  );
}
