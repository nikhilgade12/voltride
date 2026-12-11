import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VoltRide Pool | Electric shared commute to HITEC City',
  description: 'Book a seat in a pooled 7-seat AC electric cab from your Kondapur society gate to HITEC City offices.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg', apple: '/icon-192.png' },
  metadataBase: new URL('https://powercharge.in'),
  openGraph: {
    title: 'VoltRide Pool',
    description: 'Your seat to HITEC City, booked before you leave home.',
    url: 'https://powercharge.in',
    siteName: 'VoltRide Pool',
    locale: 'en_IN',
    type: 'website',
  },
};

export const viewport: Viewport = { themeColor: '#0f7b5f', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
