import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Caveat, Inter, Playfair_Display } from 'next/font/google';
import SiteFooter from '@/components/SiteFooter';
import SiteNav from '@/components/SiteNav';
import './globals.css';

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-playfair',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-inter',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['500', '600'],
  display: 'swap',
  variable: '--font-caveat',
});

export const metadata: Metadata = {
  title: {
    default: 'Mackenzie Reid — Handmade jewelry',
    template: '%s — Mackenzie Reid',
  },
  description: 'Handmade jewelry by Mackenzie Reid. Every piece has a story.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${playfairDisplay.variable} ${inter.variable} ${caveat.variable}`}
    >
      <body>
        <SiteNav />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
