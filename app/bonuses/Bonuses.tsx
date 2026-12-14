'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PROMOS } from '@/lib/data';
import { img } from '@/lib/asset';
import { useStore } from '@/lib/store';
import Countdown from '@/components/Countdown';
import Icon from '@/components/Icon';

const AMOUNT: Record<string, number> = { welcome: 500, reload: 250, cashback: 100 };
const TABS = ['All', 'Welcome', 'Weekly', 'Daily', 'Tournament', 'VIP'];

export default function Bonuses() {
  const { claimed, claim, user, openModal } = useStore();
  const [m, setM] = useState(false); useEffect(() => setM(true), []);
  const [tab, setTab] = useState('All');
  const list = PROMOS.filter((p) => tab === 'All' || p.tag === tab || (tab === 'Weekly' && p.tag === 'Cashback'));
  return (
    <div className="wrap page">
      <section className="page-hero bonus-hero">
        <img className="bg" src={img('bg/beach-sunset.webp')} alt="" />
        <img className="char" src={img('art/girl-red.webp')} alt="" />
        <div className="ph-copy">
          <span className="eyebrow">Bonuses &amp; promotions</span>
          <h1 className="display">Drop the rules.<br />Grab the chips</h1>
          <p className="muted">Every offer here pays in demo credits. Activate one, play, and watch your wallet grow.</p>
          {!(m && user) && <button className="btn btn-neon btn-lg" onClick={() => openModal('signup')}>Create account</button>}
        </div>
      </section>

      <div className="bonus-bar">
        <div className="tabs">{TABS.map((t) => <button key={t} className={`tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>{t}</button>)}</div>
        <div className="promo-code"><input className="input" placeholder="Promo code" aria-label="Promo code" id="pcode" /><button className="btn btn-ghost" onClick={() => { const el = document.getElementById('pcode') as HTMLInputElement; useStore.getState().toast(el.value.trim().toUpperCase() === 'CRIME' ? { kind: 'win', title: 'Code accepted', text: '+50 demo credits' } : { kind: 'error', title: 'Code not found', text: 'Try CRIME' }); if (el.value.trim().toUpperCase() === 'CRIME') useStore.getState().claim('code-crime', 50); }}>Apply</button></div>
      </div>

      <div className="bonus-grid" data-reveal="stagger">
        {list.map((p) => {
          const done = m && claimed.includes(p.id);
          const amt = AMOUNT[p.id];
          return (
            <article key={p.id} className="bcard">
              <div className="bcard-art"><img className="bg" src={img(`bg/${p.bg}.webp`)} alt="" loading="lazy" /><img className="bcard-ch" src={img(`art/${p.art}.webp`)} alt="" loading="lazy" /><span className="pill bcard-tag">{p.tag}</span></div>
              <div className="bcard-body">
                <h3 className="h-sec">{p.title}</h3>
                <p className="muted">{p.text}</p>
                {p.id === 'reload' && <div className="bcard-cd"><span className="dim">Ends in</span><Countdown small /></div>}
                <div className="bcard-foot">
                  {amt ? (done ? <span className="claimed"><Icon name="check" size={16} />Activated</span> : <button className="btn btn-neon btn-sm" onClick={() => claim(p.id, amt)}>{p.cta}</button>) : <Link href={p.href || '/lobby'} className="btn btn-neon btn-sm">{p.cta}</Link>}
                  <Link href="/info/terms" className="dim terms">Terms apply</Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <section className="section vip-strip panel" data-reveal>
        <img src={img('art/boss-hat.webp')} alt="" />
        <div><span className="eyebrow">VIP club</span><h2 className="h-sec">The Syndicate</h2><p className="muted">Every credit you play earns XP. Climb from Street to Kingpin and unlock faster cashback and private tables.</p></div>
        <Link href="/profile" className="btn btn-ghost">See my level</Link>
      </section>
    </div>
  );
}
