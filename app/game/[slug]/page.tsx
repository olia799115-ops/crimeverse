import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GAMES, PROVIDERS } from '@/lib/data';
import SlotMachine from '@/components/SlotMachine';
import GameRow from '@/components/GameRow';
import Winners from '@/components/Winners';
import FavButton from './FavButton';

export function generateStaticParams() { return GAMES.map((g) => ({ slug: g.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return { title: GAMES.find((g) => g.slug === slug)?.title || 'Game' }; }

const BG: Record<string, string> = { slot: 'bg/street-red.webp', crash: 'bg/crash-car.webp', table: 'bg/villa.webp', live: 'bg/neon-blue.webp' };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = GAMES.find((x) => x.slug === slug); if (!g) notFound();
  const prov = PROVIDERS.find((p) => p.id === g.provider)!;
  return (
    <div className="wrap page">
      <nav className="crumbs" aria-label="Breadcrumbs"><Link href="/">Home</Link>/<Link href={`/lobby?cat=${g.type}`}>Lobby</Link>/<span>{g.title}</span></nav>
      <div className="page-title"><h1>{g.title}</h1><div className="gp-meta"><span className="pill">{prov.name}</span><span className="pill">RTP {g.rtp}%</span><span className="pill">{g.volatility} volatility</span><FavButton slug={g.slug} /></div></div>
      <div className="gp">
        <SlotMachine game={g.slug} title={g.title} bg={BG[g.type]} hero={`games/${g.slug}.webp`} />
      </div>
      <p className="dim gp-note">Demo version. The real game by {prov.name} would load here; this concept runs a built-in slot so every game is playable.</p>
      <section className="section"><Winners rows={5} title="Latest bets" /></section>
      <GameRow title={`More from ${prov.name}`} games={GAMES.filter((x) => x.provider === g.provider && x.slug !== g.slug).concat(GAMES.filter((x) => x.provider !== g.provider).slice(0, 4))} href={`/lobby?provider=${g.provider}`} />
    </div>
  );
}
