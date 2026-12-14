import { Suspense } from 'react';
import Lobby from './Lobby';
import FigCanvas from '@/components/fig/FigCanvas';
import FigWire from '@/components/fig/FigWire';
import FigLobby from '@/figma/FigLobby';
export const metadata = { title: 'Lobby' };
export default function Page() {
  return (
    <>
      <div className="desk-only fig-page">
        <FigCanvas id="lobby" y0={84} h={2944 - 84} full={2944}><FigLobby /></FigCanvas>
        <FigWire page="lobby" />
      </div>
      <div className="mob-only">
        <Suspense fallback={<div className="wrap"><div className="skel" style={{ height: 600, marginTop: 30 }} /></div>}><Lobby /></Suspense>
      </div>
    </>
  );
}
