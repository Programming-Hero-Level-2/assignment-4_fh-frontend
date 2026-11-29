'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Tag,
  Bell,
  ChevronRight,
  Store,
} from 'lucide-react';
import { Logo } from '@/components/shared/Logo';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Separator } from '@/components/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingBag, badge: '12' },
  { href: '/admin/restaurants', label: 'Restaurants', icon: Store },
  { href: '/admin/cuisines', label: 'Cuisines', icon: Tag },
];

function AdminSidebarContent({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();
  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false);
  };
  return (
    <>
      <SidebarHeader className="border-b px-5 py-4">
        <div className="flex items-center gap-2">
          <Logo />
        </div>
      </SidebarHeader>

      <SidebarContent className="overflow-hidden">
        <SidebarGroup>
          <SidebarGroupLabel>Admin Panel</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map(({ href, label, icon: Icon, badge }) => {
                const active =
                  pathname === href ||
                  (href !== '/admin' && pathname.startsWith(href));
                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      className={cn(
                        active &&
                          'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary',
                      )}
                    >
                      <Link href={href} onClick={closeOnMobile}>
                        <Icon className="h-4 w-4" />
                        <span className="flex-1">{label}</span>
                        {active && (
                          <ChevronRight className="h-3.5 w-3.5 ml-auto" />
                        )}
                      </Link>
                    </SidebarMenuButton>
                    {badge && (
                      <SidebarMenuBadge className="bg-primary text-white">
                        {badge}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3 px-1">
          <div className="h-8 w-8 rounded-full bg-violet-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
            {adminName ? adminName.substring(0, 2).toUpperCase() : ''}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{adminName}</p>
            <p className="text-xs text-muted-foreground truncate">
              {adminEmail}
            </p>
          </div>
        </div>
      </SidebarFooter>
    </>
  );
}

function AdminTopbar() {
  const { state } = useSidebar();

  const positioningClass =
    state === 'collapsed'
      ? 'md:top-0 md:left-0 md:right-0 md:rounded-none'
      : 'md:top-2 md:left-[calc(var(--sidebar-width)+0.5rem)] md:right-2 md:rounded-t-xl';

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-30 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/80 transition-[left,right,top,border-radius] duration-200',
        positioningClass,
      )}
    >
      <SidebarTrigger className="-ml-1 h-8 w-8 rounded-lg border bg-background shadow-sm transition-colors hover:bg-muted" />
      <Separator orientation="vertical" className="h-5" />
      <div className="flex-1">
        <p className="hidden text-xs text-muted-foreground sm:block">
          Welcome back, Grace 👋
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button className="relative flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
        </button>
        <ThemeToggle />
        <Link
          href="/"
          className="hidden items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground sm:flex"
        >
          ← Back to site
        </Link>
      </div>
    </header>
  );
}

export function AdminLayoutClient({
  children,
  adminName,
  adminEmail,
}: {
  children: React.ReactNode;
  adminName: string;
  adminEmail: string;
}) {
  return (
    <SidebarProvider>
      <Sidebar variant="inset" collapsible="offcanvas">
        <AdminSidebarContent adminName={adminName} adminEmail={adminEmail} />
      </Sidebar>

      <SidebarInset className="flex flex-col">
        <AdminTopbar />

        {/* Page content */}
        <main className="px-4 pb-4 pt-20 lg:px-8 lg:pb-8 lg:pt-20">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

AdminLayoutClient.displayName = 'AdminLayoutClient';
