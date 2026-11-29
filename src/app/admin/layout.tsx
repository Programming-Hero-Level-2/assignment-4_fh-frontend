import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/services/auth';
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

  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
