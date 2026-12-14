import GamePage from '@/components/GamePage';
import Roulette from './Roulette';
import FigCanvas from '@/components/fig/FigCanvas';
import FigRoulette from '@/figma/FigRoulette';
import RouletteFig from '@/components/fig/RouletteFig';
export const metadata = { title: 'Roulette' };
export default function Page() {
  return (
    <>
      <div className="desk-only fig-page">
        <FigCanvas id="roulette" y0={84} h={1580 - 84} full={1580}><FigRoulette /><RouletteFig /></FigCanvas>
      </div>
      <div className="mob-only">
        <GamePage title="Roulette" tag="European · 37 pockets" edge="2.7%" rules={['Pick a chip value at the bottom left.', 'Tap numbers or outside bets on the table to place chips. Tap again to stack.', 'Press Make a bet to spin. Straight numbers pay 35 to 1, dozens and columns 2 to 1, red/black, odd/even and halves 1 to 1.', 'After a spin, press Repeat bet to play the same chips again.']}><Roulette /></GamePage>
      </div>
    </>
  );
}
