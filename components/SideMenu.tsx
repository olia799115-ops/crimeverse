'use client';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { CATEGORIES } from '@/lib/data';
import { img } from '@/lib/asset';
import Icon from './Icon';
import Logo from './Logo';

const LINKS = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/lobby', label: 'Lobby', icon: 'grid' },
  { href: '/games/crash', label: 'Crash', icon: 'rocket' },
  { href: '/games/roulette', label: 'Roulette', icon: 'roulette' },
  { href: '/games/mines', label: 'Mines', icon: 'flame' },
  { href: '/games/dice', label: 'Dice', icon: 'dice' },
  { href: '/games/slot', label: 'Slot', icon: 'slot' },
  { href: '/tournament', label: 'Tournament', icon: 'trophy' },
  { href: '/profile', label: 'VIP club', icon: 'crown' },
];

export default function SideMenu() {
  const { modal, closeModal, openModal } = useStore();
  const open = modal === 'menu';
  return (
    <div className={`drawer-wrap ${open ? 'open' : ''}`} aria-hidden={!open}>
      <div className="drawer-bg" onClick={closeModal} />
      <aside className="drawer" aria-label="Menu">
        <div className="drawer-top"><Logo small /><button className="icon-btn" onClick={closeModal} aria-label="Close menu"><Icon name="close" /></button></div>
        <button className="drawer-search" onClick={() => openModal('search')}><Icon name="search" size={18} />Search games</button>
        <div className="drawer-promos">
          <Link href="/bonuses" onClick={closeModal}><img src={img('icons/gift.webp')} alt="" />Bonuses</Link>
          <Link href="/bank" onClick={closeModal}><img src={img('icons/piggy.webp')} alt="" />Bank</Link>
          <Link href="/wheel" onClick={closeModal}><img src={img('icons/wheel.webp')} alt="" />Wheel</Link>
        </div>
        <nav className="drawer-nav">
          {LINKS.map((l) => <Link key={l.href} href={l.href} onClick={closeModal}><Icon name={l.icon} size={18} />{l.label}</Link>)}
        </nav>
        <div className="drawer-cats">
          <span className="eyebrow">Categories</span>
          {CATEGORIES.slice(1).map((c) => <Link key={c.id} href={`/lobby?cat=${c.id}`} onClick={closeModal}>{c.label}</Link>)}
        </div>
        <Link href="/info/responsible-gaming" className="drawer-rg" onClick={closeModal}><Icon name="shield" size={18} />Responsible gaming · 18+</Link>
      </aside>
    </div>
  );
}
