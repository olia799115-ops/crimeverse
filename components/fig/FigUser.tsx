'use client';
/** Logged-in state of the Figma header: balance + avatar in place of Sign Up / Log In. */
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useStore, fmt } from '@/lib/store';
import Avatar from '@/components/Avatar';

export default function FigUser() {
  const { user, balance, openModal, logOut } = useStore();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    document.documentElement.classList.toggle('cv-auth', !!(ready && user));
  }, [ready, user]);
  if (!ready || !user) return null;
  return (
    <div className="fu">
      <button className="fu-bal" onClick={() => openModal('deposit')} aria-label="Deposit demo credits">
        <span className="fu-coin">◆</span>{fmt(balance)}<span className="fu-plus">+</span>
      </button>
      <button className="fu-me" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Account menu">
        <Avatar src={user.avatar} size={42} />
      </button>
      {open && (
        <div className="fu-drop" role="menu" onClick={() => setOpen(false)}>
          <Link href="/profile" role="menuitem">Profile</Link>
          <Link href="/bank" role="menuitem">Bank</Link>
          <Link href="/profile?tab=history" role="menuitem">Bet history</Link>
          <button role="menuitem" onClick={logOut}>Log out</button>
        </div>
      )}
    </div>
  );
}
