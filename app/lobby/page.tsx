import { Suspense } from 'react';
import Lobby from './Lobby';
export const metadata = { title: 'Lobby' };
export default function Page() { return <Suspense fallback={<div className="wrap"><div className="skel" style={{ height: 600, marginTop: 30 }} /></div>}><Lobby /></Suspense>; }
