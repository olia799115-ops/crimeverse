export type GameType = 'slot' | 'table' | 'live' | 'crash';
export type Game = {
  slug: string; title: string; provider: string; type: GameType; badge?: 'new' | 'hot';
  rtp: number; volatility: 'Low' | 'Medium' | 'High'; players: number; tags: string[];
};

export const PROVIDERS = [
  { id: 'bgaming', name: 'BGaming' },
  { id: 'pragmatic', name: 'Pragmatic Play' },
  { id: 'playngo', name: "Play'n GO" },
  { id: 'playson', name: 'Playson' },
  { id: 'evolution', name: 'Evolution' },
];

export const GAMES: Game[] = [
  { slug: 'lucky-spin', title: 'Lucky Spin', provider: 'bgaming', type: 'slot', badge: 'new', rtp: 96.4, volatility: 'Medium', players: 2232, tags: ['popular'] },
  { slug: 'crash-x', title: 'Crash X', provider: 'pragmatic', type: 'crash', rtp: 97.0, volatility: 'High', players: 3250, tags: ['popular'] },
  { slug: 'queens-cut', title: "Queen's Cut", provider: 'playson', type: 'table', rtp: 98.6, volatility: 'Low', players: 2640, tags: ['popular'] },
  { slug: 'golden-vault', title: 'Golden Vault', provider: 'pragmatic', type: 'slot', badge: 'new', rtp: 96.1, volatility: 'High', players: 1980, tags: ['popular'] },
  { slug: 'table-boss', title: 'Table Boss', provider: 'evolution', type: 'live', rtp: 99.2, volatility: 'Low', players: 5837, tags: ['popular'] },
  { slug: 'red-deal', title: 'Red Deal', provider: 'evolution', type: 'live', badge: 'hot', rtp: 98.9, volatility: 'Low', players: 4218, tags: ['popular'] },
  { slug: 'boss-bet', title: 'Boss Bet', provider: 'playngo', type: 'slot', rtp: 96.2, volatility: 'Medium', players: 1410, tags: ['new'] },
  { slug: 'dice-queen', title: 'Dice Queen', provider: 'bgaming', type: 'slot', badge: 'hot', rtp: 96.8, volatility: 'High', players: 1876, tags: ['new'] },
  { slug: 'crash-boost', title: 'Crash Boost', provider: 'bgaming', type: 'crash', rtp: 97.0, volatility: 'High', players: 2904, tags: ['new'] },
  { slug: 'vegas-heat', title: 'Vegas Heat', provider: 'playson', type: 'slot', badge: 'hot', rtp: 95.9, volatility: 'Medium', players: 1322, tags: ['new'] },
  { slug: 'hack-runner-x', title: 'Hack Runner X', provider: 'playngo', type: 'slot', rtp: 96.5, volatility: 'High', players: 988, tags: ['new'] },
  { slug: 'fate-spin', title: 'Fate Spin', provider: 'pragmatic', type: 'table', badge: 'new', rtp: 97.3, volatility: 'Medium', players: 1155, tags: ['new'] },
  { slug: 'vice-stakes', title: 'Vice Stakes', provider: 'playson', type: 'slot', badge: 'hot', rtp: 96.0, volatility: 'High', players: 5690, tags: ['trending'] },
  { slug: 'royal-flush', title: 'Royal Flush', provider: 'evolution', type: 'live', rtp: 99.5, volatility: 'Low', players: 2334, tags: ['trending'] },
  { slug: 'pink-flare', title: 'Pink Flare', provider: 'bgaming', type: 'slot', rtp: 96.3, volatility: 'Medium', players: 5690, tags: ['trending'] },
  { slug: 'jackpot-kings', title: 'Jackpot Kings', provider: 'pragmatic', type: 'slot', badge: 'new', rtp: 95.5, volatility: 'High', players: 3012, tags: ['trending'] },
  { slug: 'lady-luck', title: 'Lady Luck', provider: 'playngo', type: 'table', badge: 'hot', rtp: 98.1, volatility: 'Low', players: 1730, tags: ['trending'] },
  { slug: 'suit-and-deal', title: 'Suit & Deal', provider: 'evolution', type: 'live', rtp: 99.4, volatility: 'Low', players: 2210, tags: ['trending'] },
];

export const ORIGINALS = [
  { slug: 'mines', title: 'Mines', icon: 'mines', href: '/games/mines', blurb: 'Dodge the bombs, cash out any time.' },
  { slug: 'roulette', title: 'Roulette', icon: 'roulette', href: '/games/roulette', blurb: 'European wheel, 37 pockets.' },
  { slug: 'slot', title: 'Slot', icon: 'slot', href: '/games/slot', blurb: 'Three reels of neon sevens.' },
  { slug: 'dice', title: 'Dice', icon: 'dice', href: '/games/dice', blurb: 'Pick your odds, roll under.' },
  { slug: 'crash', title: 'Crash', icon: 'rocket', href: '/games/crash', blurb: 'Ride the multiplier, jump before it crashes.' },
];

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'popular', label: 'Popular' },
  { id: 'new', label: 'New' },
  { id: 'slot', label: 'Slots' },
  { id: 'crash', label: 'Crash' },
  { id: 'table', label: 'Table games' },
  { id: 'live', label: 'Live casino' },
  { id: 'originals', label: 'Originals' },
] as const;

export const AVATARS = ['girl-cap', 'gunman', 'girl-pink', 'boss-hat', 'girl-red', 'man-orange', 'girl-green', 'man-hat2', 'girl-gold', 'girl-cyan'];

export const PLAYERS = [
  { name: 'Rust', avatar: 'gunman' },
  { name: 'BladeX', avatar: 'man-orange' },
  { name: 'Queenie', avatar: 'girl-red' },
  { name: 'Nova', avatar: 'girl-cyan' },
  { name: 'Viper', avatar: 'girl-green' },
  { name: 'Kingpin', avatar: 'boss-hat' },
  { name: 'Duchess', avatar: 'girl-gold' },
  { name: 'Mamba', avatar: 'girl-cap' },
  { name: 'Ghost', avatar: 'man-hat2' },
];

export const PROMOS = [
  { id: 'welcome', title: 'Drop the rules. Grab the chips', text: 'A welcome pack of demo chips for your first visit to the Crimeverse.', art: 'girl-red', bg: 'sunset-road', cta: 'Claim pack', tag: 'Welcome' },
  { id: 'reload', title: 'Slots, shots and power moves', text: 'Weekly reload: top up your demo wallet every Monday.', art: 'girl-gold', bg: 'neon-street', cta: 'Activate', tag: 'Weekly' },
  { id: 'cashback', title: 'No cops. Just rewards', text: 'Get part of your demo losses back every Sunday night.', art: 'gunman', bg: 'beach-sunset', cta: 'Learn more', tag: 'Cashback' },
  { id: 'wheel', title: 'Spin the Wheel every day', text: 'One free spin every 24 hours. Prizes land straight in your wallet.', art: 'girl-cocktail', bg: 'purple-skyline', cta: 'Spin now', tag: 'Daily', href: '/wheel' },
  { id: 'tournament', title: 'Rule the streets', text: 'Climb the Crime Kings leaderboard and take the crown this week.', art: 'girl-bat', bg: 'city-blue', cta: 'Join tournament', tag: 'Tournament', href: '/tournament' },
  { id: 'vip', title: 'Join the Syndicate', text: 'Level up with every bet and unlock VIP perks and private tables.', art: 'boss-hat', bg: 'street-red', cta: 'View levels', tag: 'VIP', href: '/profile' },
];

export const FOOTER_LINKS = {
  Casino: [['Lobby', '/lobby'], ['Slots', '/lobby?cat=slot'], ['Roulette', '/games/roulette'], ['Crash', '/games/crash'], ['Live casino', '/lobby?cat=live'], ['Providers', '/lobby?cat=all']],
  Promo: [['Bonuses', '/bonuses'], ['Wheel of fortune', '/wheel'], ['Tournament', '/tournament'], ['VIP club', '/profile']],
  'About us': [['Terms and conditions', '/info/terms'], ['Responsible gaming', '/info/responsible-gaming'], ['Fairness and RNG', '/info/fairness'], ['Privacy policy', '/info/privacy']],
  Support: [['Help centre', '/info/help'], ['Payment options', '/bank'], ['Contact us', '/info/help']],
} as const;

export const INFO_PAGES: Record<string, { title: string; body: string[] }> = {
  terms: { title: 'Terms and conditions', body: ['Crimeverse is a fictional casino concept made for a design portfolio. No real money can be deposited, wagered or withdrawn.', 'All balances on this site are demo credits stored only in your browser. They have no cash value and reset when you clear site data.', 'Game results are generated locally with a random number generator and exist for demonstration only.'] },
  'responsible-gaming': { title: 'Responsible gaming', body: ['Even in a demo, we show the tools a real casino must offer: deposit limits, session reminders, time-outs and self-exclusion.', 'You can set a demo deposit limit in your profile settings and reset your wallet at any time.', 'If gambling is affecting your life, reach out to a local support organisation. Help is free and confidential.'] },
  fairness: { title: 'Fairness and RNG', body: ['Every original game uses the browser cryptographic random generator (crypto.getRandomValues).', 'House edges shown on each game reflect typical industry values so the demo behaves like a real product.'] },
  privacy: { title: 'Privacy policy', body: ['This demo stores your nickname, avatar and demo balance in local storage on your device only. Nothing is sent to a server.'] },
  help: { title: 'Help centre', body: ['How do I get demo credits? Sign up and you get a starter balance. Top it up anytime from the Bank page.', 'Can I withdraw? Withdrawals are simulated: the flow works, but no money moves.', 'Found a bug? This is a portfolio concept. Thanks for exploring it.'] },
};
