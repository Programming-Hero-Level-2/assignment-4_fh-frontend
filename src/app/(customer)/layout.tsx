import { Header } from '@/components/shared/Header';
import { Footer } from '@/components/shared/Footer';
import { CartDrawer } from '@/components/customer/CartDrawer';

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
