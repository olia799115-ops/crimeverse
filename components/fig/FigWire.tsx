'use client';
/**
 * Brings the Figma-exported markup to life: links, buttons, carousels,
 * the tournament countdown and the marquee. Elements are found by their
 * Figma node id, so the exported markup itself stays untouched.
 */
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, type Modal } from '@/lib/store';
import { GAMES } from '@/lib/data';

type Act = string | { modal: Exclude<Modal, null> } | (() => void);

const slug = (t: string) =>
  t.trim().toLowerCase().replace(/&/g, 'and').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const CATS: Record<string, string> = {
  'All Games': 'all', New: 'new', 'Top of the Month': 'popular', 'Pays More': 'slot', 'Crash Games': 'crash',
  Vanguard: 'table', 'Buy Bonus': 'slot', Joker: 'slot', 'Show Games': 'live',
};

const FOOTER: Record<string, string> = {
  Slots: '/lobby?cat=slot', Roulette: '/games/roulette', 'Live Baccarat': '/lobby?cat=live', Blackjack: '/lobby?cat=table',
  'Live Casino': '/lobby?cat=live', Sportsbook: '/lobby', Providers: '/lobby',
  'Affiliate FAQ': '/info/help', 'General Betting Rules': '/info/terms', 'Help Centre': '/info/help', 'Payment Options': '/bank',
  'The Clubhouse FAQ': '/info/help', 'Terms and Conditions': '/info/terms', 'Responsible Gaming': '/info/responsible-gaming',
  'Self-Exclusion': '/info/responsible-gaming', 'Dispute Resolution': '/info/help', AML: '/info/terms', 'Fairness and RNG Testing': '/info/fairness',
};

export const PAGE_ACTS: Record<string, Record<string, Act>> = {
  header: {
    '0:2161': { modal: 'menu' }, '0:2163': '/', '0:2178': '/',
    '0:2198': '/bonuses', '0:2202': '/bank', '0:2206': '/wheel',
    '0:2180': { modal: 'signup' }, '0:2188': { modal: 'login' },
  },
  home: {
    '0:1375': { modal: 'wallet' },
    '0:1727': '/games/mines', '0:1743': '/games/roulette', '0:1761': '/games/slot', '0:1777': '/games/dice', '0:1793': '/games/crash',
    '0:1454': { modal: 'signup' }, '0:1462': '/bonuses', '0:1483': '/games/slot',
    '0:1658': '/tournament', '0:1951': { modal: 'wallet' },
    '0:1668': '/lobby?cat=popular', '0:1811': '/lobby?cat=new', '0:1870': '/lobby?cat=new',
  },
  home2: {
    '0:3341': { modal: 'wallet' }, '0:3344': { modal: 'wallet' },
    '0:2562': '/games/crash', '0:2608': '/games/slot', '0:2625': '/info/help',
  },
  lobby: {
    '0:3474': '/bonuses', '0:3494': '/bonuses', '0:3514': '/games/slot',
    '0:3575': '/games/mines', '0:3591': '/games/roulette', '0:3609': '/games/slot', '0:3625': '/games/dice', '0:3641': '/games/crash',
  },
};

/** Card rows: [row, its clip box, left arrow group, right arrow group] */
const ROWS: Record<string, [string, string, string, boolean?][]> = {
  home: [['0:1669', '0:1667', '0:1719'], ['0:1812', '0:1810', '0:1862'], ['0:1871', '0:1869', '0:1921'], ['0:2225', '0:2224', '0:2262', true]],
  lobby: [['0:3661', '0:3659', '0:3711'], ['0:3720', '0:3718', '0:3772'], ['0:3827', '0:3825', '0:3876'], ['0:3782', '0:3781', '0:3818', true]],
};

/** Lobby filter tabs: tab label -> which games stay visible */
const TABS: Record<string, string> = { lobby: '0:3540' };
const TAB_FILTER: Record<string, (slug: string) => boolean> = {
  All: () => true,
  Popular: (s) => !!GAMES.find((g) => g.slug === s && (g.tags.includes('popular') || g.badge === 'hot')),
  Slots: (s) => GAMES.find((g) => g.slug === s)?.type === 'slot',
  Games: (s) => ['table', 'crash'].includes(GAMES.find((g) => g.slug === s)?.type || ''),
  'Casino Aovivo': (s) => GAMES.find((g) => g.slug === s)?.type === 'live',
  Chess: (s) => GAMES.find((g) => g.slug === s)?.type === 'table',
  Fishing: (s) => GAMES.find((g) => g.slug === s)?.type === 'crash',
};

const COUNTDOWN: Record<string, string[]> = {
  home: ['0:1646', '0:1652', '0:1656'],
  home2: ['0:2550', '0:2556', '0:2560', '0:2596', '0:2602', '0:2606'],
};

/** Lists whose items link to a game page when their text names a game */
const GAME_LISTS: Record<string, string[]> = { home: ['0:1524'], home2: ['0:2460', '0:2867'] };
const gameIn = (text: string) => {
  const lines = text.split('\n').map((x) => slug(x)).filter(Boolean);
  return GAMES.find((g) => lines.includes(g.slug));
};

export default function FigWire({ page }: { page: string }) {
  const router = useRouter();
  const openModal = useStore((s) => s.openModal);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>(`[data-fig="${page}"]`);
    if (!root) return;
    const q = (id: string) => root.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
    const offs: (() => void)[] = [];
    const run = (a: Act) => {
      if (typeof a === 'function') a();
      else if (typeof a === 'string') router.push(a);
      else openModal(a.modal);
    };
    const bind = (el: HTMLElement | null, a: Act, label?: string) => {
      if (!el || el.dataset.fx) return;
      el.dataset.fx = '1';
      el.tabIndex = 0;
      el.setAttribute('role', typeof a === 'string' ? 'link' : 'button');
      const name = label || el.innerText.replace(/\s+/g, ' ').trim();
      if (name) el.setAttribute('aria-label', name);
      const click = (e: Event) => { e.preventDefault(); e.stopPropagation(); run(a); };
      const key = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') click(e); };
      el.addEventListener('click', click);
      el.addEventListener('keydown', key);
      offs.push(() => { el.removeEventListener('click', click); el.removeEventListener('keydown', key); delete el.dataset.fx; });
    };

    for (const [id, a] of Object.entries(PAGE_ACTS[page] || {})) bind(q(id), a);

    // category bar
    root.querySelectorAll<HTMLElement>('[data-node-id="0:2211"] > *').forEach((el) => {
      const c = CATS[el.innerText.trim()];
      if (c) bind(el, `/lobby?cat=${c}`);
    });

    // game cards: every card whose title matches a game page
    const gameRows = (ROWS[page] || []).filter((r) => !r[3]);
    const cardRows = gameRows.map((r) => q(r[0]));
    const bindCard = (card: HTMLElement) => {
      const t = card.innerText.split('\n').map((x) => x.trim()).find((x) => x && !/^(HOT|NEW)$/i.test(x));
      if (t) bind(card, `/game/${slug(t)}/`, t);
    };
    // carousels: add the cards of the other rows so the arrows have something to scroll
    (ROWS[page] || []).forEach(([rowId, clipId, arrowsId, isProv], i) => {
      const row = q(rowId), clip = q(clipId), arrows = q(arrowsId);
      if (!row || !clip) return;
      const own = [...row.children] as HTMLElement[];
      const isGames = !isProv;
      const extra = isGames ? cardRows.filter((r, j) => r && j !== i).flatMap((r) => [...(r as HTMLElement).children].slice(0, 6)) : own;
      if (!row.dataset.cloned) {
        extra.forEach((c) => { const n = c.cloneNode(true) as HTMLElement; n.removeAttribute('data-fx'); n.dataset.clone = '1'; row.appendChild(n); });
        row.dataset.cloned = '1';
      }
      clip.style.clipPath = 'inset(-40px 0 -40px 0)';
      if (isGames) ([...row.children] as HTMLElement[]).forEach(bindCard);
      const all = [...row.children] as HTMLElement[];
      const step = all[1] ? all[1].offsetLeft - all[0].offsetLeft : 300;
      const visible = Math.round(clip.offsetWidth / step) || 6;
      let idx = 0;
      const go = (d: number) => {
        const items = all.filter((x) => x.style.display !== 'none');
        idx = Math.max(0, Math.min(items.length - visible, idx + d));
        row.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1)';
        row.style.transform = `translateX(${-idx * step}px)`;
      };
      (row as HTMLElement & { _reset?: () => void })._reset = () => { idx = 0; row.style.transform = ''; };
      let box: HTMLElement | null = arrows;
      while (box && box.children.length === 1) box = box.children[0] as HTMLElement;
      const btns = box ? ([...box.children] as HTMLElement[]) : [];
      if (btns[0]) bind(btns[0], () => go(-1), 'Previous');
      if (btns[1]) bind(btns[1], () => go(1), 'Next');
    });

    // lobby filter tabs
    const tabsBox = TABS[page] ? q(TABS[page]) : null;
    if (tabsBox) {
      const tabs = [...tabsBox.children] as HTMLElement[];
      const pick = (tab: HTMLElement) => {
        tabs.forEach((t) => t.classList.toggle('fig-tab-on', t === tab));
        const f = TAB_FILTER[tab.innerText.trim()] || TAB_FILTER.All;
        cardRows.forEach((r) => {
          if (!r) return;
          ([...r.children] as HTMLElement[]).forEach((c) => {
            const t = c.getAttribute('aria-label') || '';
            c.style.display = f(slug(t)) ? '' : 'none';
          });
          (r as HTMLElement & { _reset?: () => void })._reset?.();
        });
      };
      tabs.forEach((t) => bind(t, () => pick(t)));
      const want = new URLSearchParams(location.search).get('cat');
      const first = tabs.find((t) => want && { popular: 'Popular', slot: 'Slots', live: 'Casino Aovivo', table: 'Chess', crash: 'Fishing', new: 'All' }[want] === t.innerText.trim());
      pick(first || tabs[0]);
    }

    // Crime Kings table rows, top-game ticker
    (GAME_LISTS[page] || []).forEach((id) => {
      q(id)?.querySelectorAll<HTMLElement>(':scope > *').forEach((r) => {
        const g = gameIn(r.innerText);
        if (g) bind(r, `/game/${g.slug}/`, g.title);
      });
    });

    // footer links
    root.querySelectorAll<HTMLElement>('[data-node-id="0:2267"] p').forEach((p) => {
      const href = FOOTER[p.innerText.trim()];
      if (href) bind(p, href);
    });

    // tournament countdown
    const cd = COUNTDOWN[page];
    let timer: number | undefined;
    if (cd) {
      const els = cd.map(q);
      let end = Number(sessionStorage.getItem('cv-tourn-end'));
      if (!end || end < Date.now()) { end = Date.now() + ((21 * 60 + 31) * 60 + 19) * 1000; sessionStorage.setItem('cv-tourn-end', String(end)); }
      const tick = () => {
        const s = Math.max(0, Math.round((end - Date.now()) / 1000));
        const v = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60];
        els.forEach((el, k) => { if (el) el.textContent = String(v[k % 3]).padStart(2, '0'); });
      };
      tick();
      timer = window.setInterval(tick, 1000);
    }
    return () => { offs.forEach((f) => f()); if (timer) clearInterval(timer); };
  }, [page, router, openModal]);

  return null;
}
