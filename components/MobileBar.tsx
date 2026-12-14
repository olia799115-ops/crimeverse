'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import Icon from './Icon';
export default function MobileBar() {
  const path = usePathname();
  const open = useStore((s) => s.openModal);
  const items = [
    { href: '/', label: 'Home', icon: 'home' },
    { href: '/lobby', label: 'Lobby', icon: 'grid' },
    { href: '/bonuses', label: 'Bonuses', icon: 'gift' },
    { href: '/profile', label: 'Profile', icon: 'user' },
  ];
  return (
    <nav className="mbar show-m" aria-label="Quick">
      {items.slice(0, 2).map((i) => <Link key={i.href} href={i.href} className={path === i.href ? 'on' : ''}><Icon name={i.icon} size={20} />{i.label}</Link>)}
      <button onClick={() => open('search')} className="mbar-s" aria-label="Search"><Icon name="search" size={22} /></button>
      {items.slice(2).map((i) => <Link key={i.href} href={i.href} className={path?.startsWith(i.href) ? 'on' : ''}><Icon name={i.icon} size={20} />{i.label}</Link>)}
    </nav>
  );
}
