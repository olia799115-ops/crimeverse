import Tournament from './Tournament';
import FigCanvas from '@/components/fig/FigCanvas';
import FigWire from '@/components/fig/FigWire';
import FigHome2 from '@/figma/FigHome2';
export const metadata = { title: 'Tournament' };
export default function Page() {
  return (
    <>
      <div className="desk-only fig-page">
        <FigCanvas id="home2" y0={84} h={2927 - 84} full={2927}><FigHome2 /></FigCanvas>
        <FigWire page="home2" />
      </div>
      <div className="mob-only"><Tournament /></div>
    </>
  );
}
