import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/services/auth';
import { getProfile } from '@/services/profile';
import { AdminLayoutClient } from './_components/AdminLayoutClient';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  const role = (user?.role ?? '').toLowerCase();

  // RBAC: admin dashboard is restricted to `admin` users.
  if (role !== 'admin') {
    redirect('/');
  }

  const profile = await getProfile().catch(() => null);
  const adminName = profile?.name ?? '';
  const adminEmail = profile?.email ?? user?.email ?? '';

  return (
    <AdminLayoutClient adminName={adminName} adminEmail={adminEmail}>
      {children}
    </AdminLayoutClient>
  );
}
