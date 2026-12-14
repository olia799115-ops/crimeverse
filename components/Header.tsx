'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useStore, fmt } from '@/lib/store';
import { img } from '@/lib/asset';
import Icon from './Icon';
import Logo from './Logo';
import Avatar from './Avatar';
import Coin from './Coin';

const NAV = [
  { href: '/bonuses', label: 'Bonuses', icon: 'gift' },
  { href: '/bank', label: 'Bank', icon: 'piggy' },
  { href: '/wheel', label: 'Wheel', icon: 'wheel' },
];

export default function Header() {
  const { user, balance, openModal, logOut } = useStore();
  const path = usePathname();
  const [mounted, setMounted] = useState(false);
  const [drop, setDrop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { setMounted(true); const f = () => setScrolled(window.scrollY > 8); f(); window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f); }, []);
  useEffect(() => setDrop(false), [path]);
  const u = mounted ? user : null;
  return (
    <header className={`hdr ${scrolled ? 'hdr-s' : ''}`}>
      <div className="hdr-in">
        <button className="icon-btn burger" onClick={() => openModal('menu')} aria-label="Open menu"><Icon name="menu" /></button>
        <Logo />
        <nav className="hdr-nav hide-m" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className={`nav-pill ${path?.startsWith(n.href) ? 'on' : ''}`}>
              <img src={img(`icons/${n.icon}.webp`)} alt="" width={30} height={30} />
              {n.label}
            </Link>
          ))}
          <Link href="/lobby" className={`nav-pill ${path?.startsWith('/lobby') ? 'on' : ''}`}><Icon name="grid" size={18} />Lobby</Link>
        </nav>
        <div className="hdr-r">
          <button className="icon-btn hide-m" onClick={() => openModal('search')} aria-label="Search games"><Icon name="search" /></button>
          {u ? (
            <>
              <div className="bal">
                <Coin size={22} />
                <span className="mono">{fmt(balance)}</span>
                <button className="bal-add" onClick={() => openModal('deposit')} aria-label="Deposit"><Icon name="plus" size={16} stroke={2.4} /></button>
              </div>
              <button className="icon-btn hide-m bell" onClick={() => openModal('notifications')} aria-label="Notifications"><Icon name="bell" /><i /></button>
              <div className="me">
                <button className="me-btn" onClick={() => setDrop((d) => !d)} aria-expanded={drop} aria-label="Account menu"><Avatar src={u.avatar} size={42} /></button>
                {drop && (
                  <div className="me-drop panel panel-glow" role="menu">
                    <div className="me-head"><Avatar src={u.avatar} size={44} /><div><b>{u.name}</b><span className="dim">{u.wallet || u.email}</span></div></div>
                    <Link href="/profile" role="menuitem"><Icon name="user" size={18} />Profile</Link>
                    <Link href="/bank" role="menuitem"><Icon name="wallet" size={18} />Bank</Link>
                    <Link href="/profile?tab=history" role="menuitem"><Icon name="history" size={18} />Bet history</Link>
                    {!u.wallet && <button role="menuitem" onClick={() => openModal('wallet')}><Icon name="bolt" size={18} />Connect wallet</button>}
                    <button role="menuitem" onClick={logOut}><Icon name="logout" size={18} />Log out</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button className="btn btn-ghost btn-sm" onClick={() => openModal('signup')}>Sign up</button>
              <button className="btn btn-neon btn-sm" onClick={() => openModal('login')}>Log in</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
