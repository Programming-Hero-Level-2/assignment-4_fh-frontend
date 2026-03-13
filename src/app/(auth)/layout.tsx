import { AuthBrandPanel } from '@/components/modules/auth/AuthBrandPanel';
import { AuthFormPanel } from '@/components/modules/auth/AuthFormPanel';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <AuthBrandPanel />
      <AuthFormPanel>{children}</AuthFormPanel>
    </div>
  );
}
