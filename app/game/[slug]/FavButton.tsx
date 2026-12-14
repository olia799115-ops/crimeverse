'use client';
import { useEffect, useState } from 'react';
import { useStore } from '@/lib/store';
import Icon from '@/components/Icon';
export default function FavButton({ slug }: { slug: string }) {
  const [m, setM] = useState(false); useEffect(() => setM(true), []);
  const fav = useStore((s) => s.favorites.includes(slug)); const t = useStore((s) => s.toggleFav);
  return <button className={`pill fav-pill ${m && fav ? 'on' : ''}`} onClick={() => t(slug)} aria-pressed={m && fav}><Icon name="heart" size={14} />{m && fav ? 'In favourites' : 'Add to favourites'}</button>;
}
