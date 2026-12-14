import GamePage from '@/components/GamePage';
import Roulette from './Roulette';
export const metadata = { title: 'Roulette' };
export default function Page() {
  return <GamePage title="Roulette" tag="European · 37 pockets" edge="2.7%" rules={['Pick a chip value at the bottom left.', 'Tap numbers or outside bets on the table to place chips. Tap again to stack.', 'Press Make a bet to spin. Straight numbers pay 35 to 1, dozens and columns 2 to 1, red/black, odd/even and halves 1 to 1.', 'After a spin, press Repeat bet to play the same chips again.']}><Roulette /></GamePage>;
}
