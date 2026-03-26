'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { CartProvider } from '@/store/cart-context';
import { Toaster } from '@/components/ui/sonner';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange={false}
    >
      <CartProvider>
        {children}
        <Toaster richColors position="top-right" />
      </CartProvider>
    </NextThemesProvider>
  );
}
