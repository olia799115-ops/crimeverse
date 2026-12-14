# Crimeverse — casino concept

A fictional neon crypto-casino concept, coded as a working demo site for a design portfolio.
No real money: every balance is demo credit stored in your browser.

**Stack:** Next.js 15 (static export), React 19, TypeScript, GSAP + ScrollTrigger, Zustand.

## Pages
- Home, Games lobby (filters, search, providers, favourites)
- Originals: Roulette, Crash, Mines, Dice, Slot (Neon Sevens) — all playable
- Game page for every lobby game (demo slot)
- Bonuses (promo code `CRIME`), Wheel of fortune (daily), Tournament, Bank (deposit/withdraw), Profile (stats, history, settings)
- Popups: sign up, log in, crypto wallet, deposit, search, notifications
- Info pages and a 404

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in ./out
```

## Deploy
Push to `main`: the GitHub Actions workflow builds the site and publishes it to GitHub Pages
(Settings → Pages → Source: GitHub Actions).
