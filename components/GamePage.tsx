import Link from 'next/link';
import Winners from './Winners';
import GameInfo from './GameInfo';
import GameRow from './GameRow';
import { GAMES } from '@/lib/data';

export default function GamePage({ title, tag, children, edge, rules }: { title: string; tag: string; children: React.ReactNode; edge: string; rules: string[] }) {
  return (
    <div className="wrap page">
      <nav className="crumbs" aria-label="Breadcrumbs"><Link href="/">Home</Link>/<Link href="/lobby?cat=originals">Originals</Link>/<span>{title}</span></nav>
      <div className="page-title"><h1>{title}</h1><span className="pill">{tag}</span></div>
      {children}
      <GameInfo name={title} edge={edge} rules={rules} />
      <section className="section"><Winners rows={6} title="Latest bets" /></section>
      <GameRow title="You may also like" games={GAMES.filter((g) => g.tags.includes('popular'))} href="/lobby" />
    </div>
  );
}
