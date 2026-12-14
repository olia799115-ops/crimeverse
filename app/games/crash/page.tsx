import GamePage from '@/components/GamePage';
import Crash from './Crash';
export const metadata = { title: 'Crash' };
export default function Page() {
  return <GamePage title="Crash" tag="Multiplayer · live rounds" edge="3%" rules={['Place your bet during the countdown before a round starts.', 'The multiplier grows from 1.00× until the car crashes at a random point.', 'Press Cash out before the crash to win bet × multiplier.', 'Set Auto cash out to leave the round automatically at your target.']}><Crash /></GamePage>;
}
