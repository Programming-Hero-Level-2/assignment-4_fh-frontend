import { Footer } from '@/components/shared/Footer';
import { Header } from '@/components/shared/Header';

const HomeLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <Header />
      <div>{children}</div>
      <Footer />
    </div>
  );
};

export default HomeLayout;
