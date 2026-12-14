import GamePage from '@/components/GamePage';
import Dice from './Dice';
export const metadata = { title: 'Dice' };
export default function Page() {
  return <GamePage title="Dice" tag="Roll 0 to 100" edge="3%" rules={['Drag the slider to set your target number.', 'Choose Roll under or Roll over. Lower win chance means a higher multiplier.', 'Press Roll dice. If the result lands on your side of the target, you win bet × multiplier.']}><Dice /></GamePage>;
}
