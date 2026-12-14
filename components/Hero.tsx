'use client';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { img } from '@/lib/asset';
import CtaButton from './CtaButton';

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.from('.hero-bg', { scale: 1.15, opacity: 0, duration: 1.6 })
        .from('.hero-glow', { scale: 0.6, opacity: 0, duration: 1.4 }, 0.2)
        .from('.hero-char', { x: 120, opacity: 0, duration: 1.3 }, 0.3)
        .from('.hero-line', { yPercent: 110, opacity: 0, duration: 1, stagger: 0.12 }, 0.45)
        .fromTo('.hero-sub', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 0.9)
        .fromTo('.hero-cta > *', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.08, clearProps: 'transform,opacity,visibility' }, 1.0)
        .fromTo('.hero-stats > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.07 }, 1.1);
      const move = (e: MouseEvent) => {
        const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
        gsap.to('.hero-char', { x: x * -26, y: y * -14, duration: 1.2, ease: 'power3.out' });
        gsap.to('.hero-bg', { x: x * 18, y: y * 10, duration: 1.6, ease: 'power3.out' });
      };
      el.addEventListener('mousemove', move);
      gsap.to('.hero-glow', { scale: 1.08, opacity: 0.8, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      return () => el.removeEventListener('mousemove', move);
    }, el);
    return () => ctx.revert();
  }, []);
  return (
    <section className="hero" ref={ref}>
      <img className="hero-bg" src={img('bg/hero.webp')} alt="" fetchPriority="high" />
      <div className="hero-fade" />
      <div className="hero-glow" />
      <img className="hero-char" src={img('art/hero-girl.webp')} alt="Crimeverse character in a pink jacket" fetchPriority="high" />
      <div className="wrap hero-in">
        <h1 className="display hero-h"><span className="hero-mask"><span className="hero-line">Welcome to the</span></span><span className="hero-mask"><span className="hero-line">Crimeverse</span></span></h1>
        <p className="hero-sub">Gear up. Play big. No rules.<br /><span className="muted">Original games, live tables and weekly tournaments in one neon city.</span></p>
        <div className="hero-cta">
          <CtaButton modal="wallet" href="/lobby" size="lg">Connect</CtaButton>
          <Link href="/lobby" className="btn btn-ghost btn-lg">Explore games</Link>
        </div>
        <div className="hero-stats">
          <div><b className="mono">2,400+</b><span>games</span></div>
          <div><b className="mono">18k</b><span>players online</span></div>
          <div><b className="mono">0 sec</b><span>demo payouts</span></div>
        </div>
      </div>
    </section>
  );
}
