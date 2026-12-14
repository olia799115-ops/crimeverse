import GamePage from '@/components/GamePage';
import Crash from './Crash';
import FigCanvas from '@/components/fig/FigCanvas';
import FigCrash from '@/figma/FigCrash';
import CrashFig from '@/components/fig/CrashFig';
export const metadata = { title: 'Crash' };
export default function Page() {
  return (
    <>
      <div className="desk-only fig-page">
        <FigCanvas id="crash" y0={84} h={1547 - 84} full={1547}><FigCrash /></FigCanvas>
        <CrashFig />
      </div>
      <div className="mob-only">
        <GamePage title="Crash" tag="Multiplayer · live rounds" edge="3%" rules={['Place your bet during the countdown before a round starts.', 'The multiplier grows from 1.00× until the car crashes at a random point.', 'Press Cash out before the crash to win bet × multiplier.', 'Set Auto cash out to leave the round automatically at your target.']}><Crash /></GamePage>
      </div>
    </>
  );
}
