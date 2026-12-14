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
      <body>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <MobileBar />
        <SideMenu />
        <Modals />
        <Toasts />
        <Reveal />
      </body>
    </html>
  );
}
