'use client';
import Link from 'next/link';
import { Game, PROVIDERS } from '@/lib/data';
import { img } from '@/lib/asset';
import { useStore } from '@/lib/store';
import Icon from './Icon';

export default function GameCard({ g }: { g: Game }) {
  const fav = useStore((s) => s.favorites.includes(g.slug));
  const toggle = useStore((s) => s.toggleFav);
  return (
    <article className="gcard">
      <Link href={`/game/${g.slug}`} className="gcard-link" aria-label={`Play ${g.title}`}>
        <img src={img(`games/${g.slug}.webp`)} alt="" loading="lazy" width={275} height={382} />
        <span className="gcard-hover">
          <span className="gcard-play"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
          <b>{g.title}</b>
          <small>{PROVIDERS.find((p) => p.id === g.provider)?.name} · RTP {g.rtp}%</small>
        </span>
      </Link>
      <button className={`gcard-fav ${fav ? 'on' : ''}`} onClick={() => toggle(g.slug)} aria-label={fav ? 'Remove from favourites' : 'Add to favourites'} aria-pressed={fav}><Icon name="heart" size={16} /></button>
      <span className="gcard-live"><i />{g.players.toLocaleString()}</span>
    </article>
  );
}
