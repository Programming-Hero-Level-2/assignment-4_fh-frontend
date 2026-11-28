import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from '@/providers/app-providers';

// Auth-dependent services read cookies and Header reads search params, so pages
// must be rendered per request instead of at build time.
export const dynamic = 'force-dynamic';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'FoodHub — Order Food Online',
    template: '%s | FoodHub',
  },
  description:
    'Order delicious food from the best local restaurants. Fast delivery, great prices.',
  keywords: ['food delivery', 'order food online', 'restaurants', 'FoodHub'],
  authors: [{ name: 'FoodHub' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://foodhub.example.com',
    siteName: 'FoodHub',
    title: 'FoodHub — Order Food Online',
    description: 'Order delicious food from the best local restaurants.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=630&fit=crop',
        width: 1200,
        height: 630,
        alt: 'FoodHub — Delicious food delivered fast',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FoodHub — Order Food Online',
    description: 'Order delicious food from the best local restaurants.',
    images: [
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&h=630&fit=crop',
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
