'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Modal = null | 'login' | 'signup' | 'wallet' | 'deposit' | 'search' | 'menu' | 'notifications';
export type Bet = { id: string; game: string; bet: number; mult: number; payout: number; time: number };
export type Tx = { id: string; kind: 'deposit' | 'withdraw' | 'bonus'; amount: number; method: string; time: number; status: 'done' | 'pending' };
export type Toast = { id: string; kind: 'win' | 'lose' | 'info' | 'error'; title: string; text?: string };
export type User = { name: string; email: string; avatar: string; joined: number; wallet?: string };

type State = {
  user: User | null;
  balance: number;
  xp: number;
  bets: Bet[];
  txs: Tx[];
  favorites: string[];
  claimed: string[];
  lastWheel: number;
  depositLimit: number;
  modal: Modal;
  toasts: Toast[];
  openModal: (m: Modal) => void;
  closeModal: () => void;
  signUp: (u: Omit<User, 'joined'>) => void;
  logOut: () => void;
  connectWallet: (w: string) => void;
  placeBet: (game: string, bet: number) => boolean;
  settle: (game: string, bet: number, mult: number) => number;
  addTx: (kind: Tx['kind'], amount: number, method: string) => void;
  toggleFav: (slug: string) => void;
  claim: (id: string, amount: number) => void;
  spinWheel: (amount: number) => void;
  setLimit: (n: number) => void;
  resetWallet: () => void;
  toast: (t: Omit<Toast, 'id'>) => void;
  dismiss: (id: string) => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);
export const START_BALANCE = 1000;

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      user: null, balance: 0, xp: 0, bets: [], txs: [], favorites: [], claimed: [], lastWheel: 0, depositLimit: 5000,
      modal: null, toasts: [],
      openModal: (modal) => set({ modal }),
      closeModal: () => set({ modal: null }),
      signUp: (u) => {
        set({ user: { ...u, joined: Date.now() }, modal: null });
        if (!get().txs.length) get().addTx('bonus', START_BALANCE, 'Welcome pack');
        get().toast({ kind: 'info', title: `Welcome, ${u.name}`, text: `${START_BALANCE.toLocaleString()} demo credits are in your wallet.` });
      },
      logOut: () => set({ user: null, modal: null }),
      connectWallet: (w) => {
        const u = get().user;
        if (u) set({ user: { ...u, wallet: w }, modal: null });
        get().toast({ kind: 'info', title: 'Wallet connected', text: `${w} (demo connection)` });
      },
      placeBet: (game, bet) => {
        const s = get();
        if (!s.user) { set({ modal: 'signup' }); return false; }
        if (bet <= 0) { s.toast({ kind: 'error', title: 'Enter a bet amount' }); return false; }
        if (bet > s.balance) { s.toast({ kind: 'error', title: 'Not enough credits', text: 'Top up your demo wallet in the Bank.' }); set({ modal: 'deposit' }); return false; }
        set({ balance: +(s.balance - bet).toFixed(2), xp: s.xp + Math.ceil(bet) });
        return true;
      },
      settle: (game, bet, mult) => {
        const payout = +(bet * mult).toFixed(2);
        set((s) => ({ balance: +(s.balance + payout).toFixed(2), bets: [{ id: uid(), game, bet, mult, payout, time: Date.now() }, ...s.bets].slice(0, 100) }));
        return payout;
      },
      addTx: (kind, amount, method) => set((s) => ({
        txs: [{ id: uid(), kind, amount, method, time: Date.now(), status: 'done' as const }, ...s.txs].slice(0, 50),
        balance: kind === 'withdraw' ? +(s.balance - amount).toFixed(2) : +(s.balance + amount).toFixed(2),
      })),
      toggleFav: (slug) => set((s) => ({ favorites: s.favorites.includes(slug) ? s.favorites.filter((f) => f !== slug) : [...s.favorites, slug] })),
      claim: (id, amount) => {
        const s = get();
        if (!s.user) { set({ modal: 'signup' }); return; }
        if (s.claimed.includes(id)) return;
        set({ claimed: [...s.claimed, id] });
        s.addTx('bonus', amount, 'Promo: ' + id);
        s.toast({ kind: 'win', title: 'Bonus activated', text: `+${amount} demo credits` });
      },
      spinWheel: (amount) => { set({ lastWheel: Date.now() }); if (amount > 0) get().addTx('bonus', amount, 'Wheel of fortune'); },
      setLimit: (n) => set({ depositLimit: n }),
      resetWallet: () => set({ balance: START_BALANCE, bets: [], txs: [], claimed: [], lastWheel: 0 }),
      toast: (t) => {
        const id = uid();
        set((s) => ({ toasts: [...s.toasts, { ...t, id }].slice(-4) }));
        setTimeout(() => get().dismiss(id), 4200);
      },
      dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    { name: 'crimeverse', partialize: ({ modal, toasts, ...rest }) => rest as unknown as State }
  )
);

export const rand = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 2 ** 32; };
export const fmt = (n: number) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
