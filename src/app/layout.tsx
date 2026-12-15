import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { PWAInstallBanner } from '@/components/PWAInstallBanner';
import { BRAND_CONFIG } from '@/lib/config';

const fontBody = Inter({
  subsets: ['latin'],
  // 'optional': si la fuente no llegó a tiempo se queda la de respaldo (sin re-dibujar toda la página)
  display: 'optional',
  variable: '--font-body',
});

const fontDisplay = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  // 'optional': si la fuente no llegó a tiempo se queda la de respaldo (sin re-dibujar toda la página)
  display: 'optional',
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: `${BRAND_CONFIG.name} - Detailing de Alta Gama & Lavadero Artesanal`,
  description:
    'Reserva online tu turno de detailing y lavado artesanal en San Rafael, Mendoza. Planes mensuales y turnos individuales con atención exclusiva.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: BRAND_CONFIG.name,
  },
  icons: {
    icon: [
      { url: '/icons/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#07111f',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`dark ${fontBody.variable} ${fontDisplay.variable}`}>
      <body className="antialiased min-h-screen selection:bg-brand-400 selection:text-slate-950 bg-background text-ink font-sans">
        {children}
        <PWAInstallBanner />
      </body>
    </html>
  );
}
