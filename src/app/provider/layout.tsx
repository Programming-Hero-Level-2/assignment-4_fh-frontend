import { ProviderProfileGet } from '@/components/modules/provider/ProviderProfileGet';
import { ProviderSidebarContent } from '@/components/modules/provider/ProviderSidebarContent';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { getCurrentUser } from '@/services/auth';
import { getProvider } from '@/services/provider';
import { getProviderOrders } from '@/services/order';
import { Bell } from 'lucide-react';
import { redirect } from 'next/navigation';

export const ProviderLayout = async ({children}: {
  children: React.ReactNode;
}) => {
  const user = await getCurrentUser();
  const role = (user?.role ?? '').toLowerCase();

  // RBAC: provider dashboard is restricted to `provider` users.
  if (role !== 'provider') {
    redirect('/');
  }

  const provider = await getProvider();

  if (!provider) {
    return <ProviderProfileGet />;
  }

  const orders = await getProviderOrders({ page: 1, pageSize: 1 });
  const orderCount = orders.success
    ? (orders.pagination?.totalItems ?? orders.data.length)
    : 0;

  return (
    <SidebarProvider>
      <Sidebar variant="inset" collapsible="offcanvas">
        <ProviderSidebarContent
          provider={{
            name: provider.name,
            email: provider.businessEmail ?? undefined,
          }}
          orderCount={orderCount}
        />
      </Sidebar>

      <SidebarInset className="flex flex-col overflow-hidden">
        {/* Topbar */}

        <header className="flex h-14 items-center gap-3 border-b bg-card px-4 shrink-0">
          {/* Floating-style trigger */}
          <SidebarTrigger className="-ml-1 h-8 w-8 rounded-lg border shadow-sm bg-background hover:bg-muted transition-colors" />
          <Separator orientation="vertical" className="h-5" />
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="h-9 w-9 relative">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
            </Button>
            <ThemeToggle />
            <div className="flex h-8 w-8 items-center justify-center rounded-full">
              {provider?.name?.substring(0, 2) || 'CB'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-5 md:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default ProviderLayout;