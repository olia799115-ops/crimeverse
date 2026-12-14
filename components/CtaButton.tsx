'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useStore, Modal } from '@/lib/store';
export default function CtaButton({ modal, href, children, size, variant = 'neon' }: { modal: Modal; href: string; children: React.ReactNode; size?: 'lg' | 'sm'; variant?: 'neon' | 'ghost' }) {
  const { user, openModal } = useStore();
  const [m, setM] = useState(false); useEffect(() => setM(true), []);
  const router = useRouter();
  return <button className={`btn btn-${variant} ${size ? 'btn-' + size : ''}`} onClick={() => (m && user ? router.push(href) : openModal(modal))}>{children}</button>;
}
