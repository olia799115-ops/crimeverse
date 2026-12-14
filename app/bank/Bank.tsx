'use client';
import { useEffect, useState } from 'react';
import { useStore, fmt } from '@/lib/store';
import { img } from '@/lib/asset';
import Coin from '@/components/Coin';
import Icon from '@/components/Icon';

const COINS = [{ id: 'BTC', n: 'Bitcoin', net: 'Bitcoin', fee: 0 }, { id: 'ETH', n: 'Ethereum', net: 'ERC-20', fee: 0 }, { id: 'USDT', n: 'Tether', net: 'TRC-20', fee: 1 }, { id: 'SOL', n: 'Solana', net: 'Solana', fee: 0 }];

export default function Bank() {
  const { user, balance, txs, addTx, toast, openModal, depositLimit } = useStore();
  const [m, setM] = useState(false); useEffect(() => setM(true), []);
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [coin, setCoin] = useState('BTC');
  const [amt, setAmt] = useState(100);
  const [addr, setAddr] = useState('');
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);
  if (!m) return <div className="wrap page"><div className="skel" style={{ height: 520, marginTop: 30 }} /></div>;
  if (!user) return (
    <div className="wrap page"><div className="gate panel">
      <img src={img('icons/piggy.webp')} alt="" /><h1 className="h-sec">Your bank opens after sign up</h1>
      <p className="muted">Create a free account to get 1,000 demo credits, then deposit or withdraw here.</p>
      <div className="gate-cta"><button className="btn btn-neon" onClick={() => openModal('signup')}>Create account</button><button className="btn btn-ghost" onClick={() => openModal('login')}>Log in</button></div>
    </div></div>
  );
  const c = COINS.find((x) => x.id === coin)!;
  const addrErr = mode === 'withdraw' && addr.trim().length < 12 ? 'Enter a wallet address (at least 12 characters)' : '';
  const amtErr = amt <= 0 ? 'Enter an amount' : mode === 'withdraw' && amt > balance ? `You can withdraw up to ${fmt(balance)}` : mode === 'deposit' && amt > depositLimit ? `Your deposit limit is ${fmt(depositLimit)}` : '';
  const submit = () => {
    setTouched(true); if (amtErr || addrErr) return;
    setBusy(true);
    setTimeout(() => { addTx(mode, amt, coin); setBusy(false); setTouched(false); toast({ kind: mode === 'deposit' ? 'win' : 'info', title: mode === 'deposit' ? 'Deposit confirmed' : 'Withdrawal sent', text: `${fmt(amt)} credits · ${coin} (demo)` }); }, 1400);
  };
  return (
    <div className="wrap page">
      <div className="page-title"><h1>Bank</h1><span className="pill"><Icon name="shield" size={14} />Demo transactions only</span></div>
      <div className="bank">
        <div className="bank-main panel panel-glow">
          <div className="seg seg-2 bank-mode"><button className={mode === 'deposit' ? 'on' : ''} onClick={() => setMode('deposit')}><Icon name="arrowDown" size={16} />Deposit</button><button className={mode === 'withdraw' ? 'on' : ''} onClick={() => setMode('withdraw')}><Icon name="arrowUp" size={16} />Withdraw</button></div>
          <span className="bet-l">Currency</span>
          <div className="coins">{COINS.map((x) => <button key={x.id} className={`coin-opt ${coin === x.id ? 'on' : ''}`} onClick={() => setCoin(x.id)}><b>{x.id}</b><small className="dim">{x.n}</small></button>)}</div>
          <div className="field"><label htmlFor="b-amt">Amount</label>
            <div className="amt-in"><Coin /><input id="b-amt" className={`input ${touched && amtErr ? 'err' : ''}`} inputMode="decimal" value={amt} onChange={(e) => setAmt(Number(e.target.value.replace(/[^\d.]/g, '')) || 0)} /></div>
            {touched && amtErr ? <span className="error">{amtErr}</span> : <span className="hint">Network: {c.net} · Fee: {c.fee ? `${c.fee} credit` : 'none'}</span>}</div>
          <div className="presets">{[50, 100, 250, 500].map((p) => <button key={p} className={amt === p ? 'on' : ''} onClick={() => setAmt(p)}>{p}</button>)}</div>
          {mode === 'deposit' ? (
            <div className="addr"><div className="qr" aria-hidden="true">{Array.from({ length: 64 }, (_, i) => <i key={i} style={{ opacity: (i * 7919 + coin.length) % 3 ? 1 : 0.1 }} />)}</div><div><span className="dim">Send {coin} to this demo address</span><code>{coin.toLowerCase()}1-crimeverse-demo-7x2k</code><button className="view-all" onClick={() => { navigator.clipboard?.writeText(`${coin.toLowerCase()}1-crimeverse-demo-7x2k`); toast({ kind: 'info', title: 'Address copied' }); }}><Icon name="copy" size={14} /> Copy</button></div></div>
          ) : (
            <div className="field"><label htmlFor="b-addr">Your {coin} wallet address</label><input id="b-addr" className={`input ${touched && addrErr ? 'err' : ''}`} value={addr} onChange={(e) => setAddr(e.target.value)} placeholder="Paste address" />{touched && addrErr && <span className="error">{addrErr}</span>}</div>
          )}
          <button className="btn btn-neon btn-lg btn-block" onClick={submit} disabled={busy}>{busy ? <><span className="spin" />Processing</> : mode === 'deposit' ? `Deposit ${fmt(amt)}` : `Withdraw ${fmt(amt)}`}</button>
        </div>
        <aside className="bank-side">
          <div className="bank-bal panel"><img src={img('icons/piggy.webp')} alt="" /><div><span className="dim">Balance</span><b className="mono">{fmt(balance)}</b><small className="dim">demo credits</small></div></div>
          <div className="panel bank-hist">
            <h2 className="h-sec">History</h2>
            {txs.length === 0 ? <p className="muted">No transactions yet.</p> : (
              <ul>{txs.slice(0, 10).map((t) => (
                <li key={t.id}><span className={`tx-ic tx-${t.kind}`}><Icon name={t.kind === 'withdraw' ? 'arrowUp' : t.kind === 'bonus' ? 'gift' : 'arrowDown'} size={16} /></span>
                  <span><b>{t.kind === 'bonus' ? t.method : `${t.kind === 'deposit' ? 'Deposit' : 'Withdrawal'} · ${t.method}`}</b><small className="dim">{new Date(t.time).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></span>
                  <b className={`mono ${t.kind === 'withdraw' ? '' : 'green'}`}>{t.kind === 'withdraw' ? '−' : '+'}{fmt(t.amount)}</b></li>
              ))}</ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
