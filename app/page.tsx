import Link from 'next/link';
import { GAMES, PLAYERS } from '@/lib/data';
import { img } from '@/lib/asset';
import Hero from '@/components/Hero';
import Ticker from '@/components/Ticker';
import Originals from '@/components/Originals';
import GameRow from '@/components/GameRow';
import Providers from '@/components/Providers';
import Countdown from '@/components/Countdown';
import Winners from '@/components/Winners';
import Avatar from '@/components/Avatar';
import CtaButton from '@/components/CtaButton';
import FigCanvas from '@/components/fig/FigCanvas';
import FigWire from '@/components/fig/FigWire';
import FigHome from '@/figma/FigHome';

const by = (tag: string) => GAMES.filter((g) => g.tags.includes(tag));

export default function Home() {
  return (
    <>
      <div className="desk-only fig-page">
        <FigCanvas id="home" y0={84} h={8013 - 84} full={8519}><FigHome /></FigCanvas>
        <FigWire page="home" />
      </div>
      <div className="mob-only">
      <Hero />
      <div className="wrap">
        <Ticker />
        <Originals />
        <GameRow title="Popular games" games={by('popular')} href="/lobby?cat=popular" />
        <GameRow title="New games" games={by('new')} href="/lobby?cat=new" />

        <section className="banner banner-duo" data-reveal>
          <img className="banner-bg" src={img('bg/tourn.webp')} alt="" loading="lazy" />
          <img className="banner-l" src={img('art/gunman.webp')} alt="" loading="lazy" data-parallax="-8" />
          <img className="banner-r" src={img('art/girl-pink.webp')} alt="" loading="lazy" data-parallax="-14" />
          <div className="banner-copy center">
            <h2 className="display">No cops.<br />Just rewards</h2>
            <p className="muted">Cashback every Sunday on your demo play. No codes, no catch.</p>
            <CtaButton modal="signup" href="/bonuses">Claim rewards</CtaButton>
          </div>
        </section>

        <GameRow title="Trending now" games={by('trending')} href="/lobby?cat=all" />
        <Providers />

        <section className="promo-duo section" data-reveal="stagger">
          {[
            { t: 'Rule the streets. Win the game', bg: 'sunset-road', ch: 'girl-red', href: '/games/crash' },
            { t: 'Spin hard. Cash harder', bg: 'neon-street', ch: 'girl-gold', href: '/games/slot' },
          ].map((p) => (
            <div key={p.t} className="promo-card">
              <img className="pc-bg" src={img(`bg/${p.bg}.webp`)} alt="" loading="lazy" />
              <img className="pc-ch" src={img(`art/${p.ch}.webp`)} alt="" loading="lazy" />
              <div className="pc-copy">
                <h3 className="display">{p.t}</h3>
                <Countdown small />
                <Link href={p.href} className="btn btn-ghost">Play</Link>
              </div>
            </div>
          ))}
        </section>

        <section className="banner banner-tourn" data-reveal>
          <img className="banner-bg" src={img('bg/city-blue.webp')} alt="" loading="lazy" />
          <img className="banner-l big" src={img('art/girl-bat.webp')} alt="" loading="lazy" data-parallax="-10" />
          <div className="banner-copy right">
            <span className="eyebrow">Weekly tournament</span>
            <h2 className="display">Tournament ends in</h2>
            <Countdown />
            <Link href="/tournament" className="btn btn-neon btn-lg">Join now</Link>
            <p className="dim">No excuses. Just your name on the leaderboard.</p>
          </div>
        </section>

        <section className="section" data-reveal>
          <div className="sec-head"><h2 className="h-sec">Top hustlers of the week</h2><Link href="/tournament" className="view-all">Leaderboard</Link></div>
          <div className="hustlers">
            {PLAYERS.slice(0, 5).map((p, i) => (
              <div key={p.name} className={`hustler h${i}`}>
                <Avatar src={p.avatar} size={76} />
                <b>{p.name}</b>
                <div className="h-stats">
                  <span><b className="mono">${[250, 210, 190, 160, 140][i]}</b><small>Last win</small></span>
                  <span className="h-rank">{i + 1}</span>
                  <span><b className="mono">${[7440, 6120, 5380, 4210, 3990][i].toLocaleString()}</b><small>Winnings</small></span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section kings" data-reveal>
          <Winners rows={6} />
          <div className="kings-art"><img src={img('bg/purple-skyline.webp')} alt="" className="ka-bg" loading="lazy" /><img src={img('art/money-man.webp')} alt="" className="ka-ch" loading="lazy" /></div>
        </section>

        <section className="banner banner-final" data-reveal>
          <img className="banner-bg" src={img('bg/beach-sunset.webp')} alt="" loading="lazy" />
          <img className="banner-l big" src={img('art/girl-cyan.webp')} alt="" loading="lazy" data-parallax="-10" />
          <div className="banner-copy right">
            <h2 className="display">One click. One shot.<br />Everything to win</h2>
            <p className="muted">Create an account in 20 seconds and get 1,000 demo credits.</p>
            <CtaButton modal="signup" href="/lobby" size="lg">Connect</CtaButton>
          </div>
        </section>
      </div>
    </div>
    </>
  );
}
