import GamePage from '@/components/GamePage';
import Mines from './Mines';
export const metadata = { title: 'Mines' };
export default function Page() {
  return <GamePage title="Mines" tag="5 × 5 field" edge="3%" rules={['Choose your bet and how many mines hide in the 25 tiles.', 'Press Make a bet, then open tiles one by one. Every safe tile raises the multiplier.', 'Cash out any time to keep your winnings. Hit a mine and the round is lost.']}><Mines /></GamePage>;
}
