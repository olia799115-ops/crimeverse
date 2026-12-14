import type { Metadata, Viewport } from 'next';
import '@fontsource/russo-one/400.css';
import '@fontsource/outfit/400.css';
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import localFont from 'next/font/local';
import './globals.css';
import './ui.css';
import './pages.css';
import './games.css';
import './more.css';
import './figma.css';
import './fig.css';
import FigCanvas from '@/components/fig/FigCanvas';
import FigWire from '@/components/fig/FigWire';
import FigUser from '@/components/fig/FigUser';
import FigHeader from '@/figma/FigHeader';
import FigFooter from '@/figma/FigFooter';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SideMenu from '@/components/SideMenu';
import Modals, { Toasts } from '@/components/Modals';
import Reveal from '@/components/Reveal';
import MobileBar from '@/components/MobileBar';

const pricedown = localFont({ src: './fonts/pricedown.ttf', variable: '--font-pricedown', display: 'swap', weight: '400' });

export const metadata: Metadata = {
  title: { default: 'Crimeverse — Neon crypto casino concept', template: '%s · Crimeverse' },
  description: 'Crimeverse is a fictional neon crypto casino concept: original games, live lobby and demo wallet. Portfolio project, no real money.',
};
export const viewport: Viewport = { themeColor: '#04061a', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={pricedown.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "(function(){var d=document.documentElement;function f(){d.style.setProperty('--fz',String(Math.min(1,d.clientWidth/1920)))}f();addEventListener('resize',f)})()" }} />
      </head>
      <body>
        <div className="fig-head desk-only">
          <FigCanvas id="header" h={84} full={8519}><FigHeader /><FigUser /></FigCanvas>
          <FigWire page="header" />
        </div>
        <div className="mob-only"><Header /></div>
        <main id="main">{children}</main>
        <div className="desk-only">
          <FigCanvas id="footer" y0={8013} h={506} full={8519}><FigFooter /></FigCanvas>
          <FigWire page="footer" />
        </div>
        <div className="mob-only"><Footer /></div>
        <MobileBar />
        <SideMenu />
        <Modals />
        <Toasts />
        <Reveal />
      </body>
    </html>
  );
}
