import GamePage from '@/components/GamePage';
import SlotMachine from '@/components/SlotMachine';
export const metadata = { title: 'Neon Sevens slot' };
export default function Page() {
  return <GamePage title="Neon Sevens" tag="3 reels · 5 lines" edge="4%" rules={['Set your total bet. It is split across 5 fixed lines.', 'Press Spin or start Auto spin for 10, 25 or 50 rounds.', 'Three matching symbols on a line pay the multiplier from the paytable. Coins pay the most.']}><SlotMachine hero="art/girl-gold.webp" /></GamePage>;
}
