import type { Metadata } from 'next';
import { DM_Sans, DM_Serif_Display } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
});

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: 'EyeAura | Luxury Eyewear Catalogue',
  description:
    'Browse premium eyeglasses and sunglasses and order directly on WhatsApp.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${dmSans.variable} ${dmSerif.variable} bg-slate-50 text-slate-900 min-h-screen flex flex-col antialiased selection:bg-amber-500 selection:text-slate-950`}
      >
        {/* Global Navigation Header */}
        <Navbar />

        {/* Main Content Viewport */}
        <main className="flex-grow pt-24 sm:pt-28">{children}</main>

        {/* Global Luxury Footer */}
        <Footer />

        {/* Floating WhatsApp Quick Action */}
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
