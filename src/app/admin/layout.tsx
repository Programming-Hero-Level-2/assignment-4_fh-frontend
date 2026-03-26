'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Tag,
  Settings,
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
  { href: '/admin/categories', label: 'Cuisines', icon: Tag },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

function AdminSidebarContent() {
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

      <SidebarContent>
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
            GK
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">Grace Kim</p>
            <p className="text-xs text-muted-foreground truncate">
              Super Admin
            </p>
          </div>
        </div>
      </SidebarFooter>
    </>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <Sidebar variant="inset" collapsible="offcanvas">
        <AdminSidebarContent />
      </Sidebar>

      <SidebarInset className="flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-14 flex items-center gap-3 px-4 border-b bg-background shrink-0">
          {/* Floating-style trigger */}
          <SidebarTrigger className="-ml-1 h-8 w-8 rounded-lg border shadow-sm bg-background hover:bg-muted transition-colors" />
          <Separator orientation="vertical" className="h-5" />
          <div className="flex-1">
            <p className="text-xs text-muted-foreground hidden sm:block">
              Welcome back, Grace 👋
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button className="relative h-9 w-9 flex items-center justify-center rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
            </button>
            <ThemeToggle />
            <Link
              href="/"
              className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Back to site
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
