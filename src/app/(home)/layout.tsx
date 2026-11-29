import { Footer } from '@/components/shared/Footer';
import { Header } from '@/components/shared/Header';
import { getCurrentUser } from '@/services/auth';

const HomeLayout = async ({ children }: { children: React.ReactNode }) => {
  const user = await getCurrentUser();
  return (
    <div>
      <Header role={user?.role ?? null} />
      <div>{children}</div>
      <Footer />
    </div>
  );
};

export default HomeLayout;
