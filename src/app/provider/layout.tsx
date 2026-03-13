'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  UtensilsCrossed,
  Tag,
  User,
  ChevronLeft,
  Bell,
  Settings,
} from 'lucide-react';
import { ProviderCreateModal } from '@/components/modules/provider/profile/ProviderCreateModal';
import { Logo } from '@/components/shared/Logo';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
  { href: '/provider', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/provider/orders', label: 'Orders', icon: ShoppingBag, badge: '3' },
  { href: '/provider/meals', label: 'Meals', icon: UtensilsCrossed },
  { href: '/provider/categories', label: 'Categories', icon: Tag },
  { href: '/provider/profile', label: 'Profile', icon: User },
];

function ProviderSidebarContent() {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();
  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false);
  };
  return (
    <>
      <SidebarHeader className="border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Logo />
          <Badge className="ml-auto text-[10px] bg-primary/10 text-primary border-primary/20">
            Partner
          </Badge>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map(({ href, label, icon: Icon, badge }) => {
                const isActive =
                  href === '/provider'
                    ? pathname === '/provider'
                    : pathname.startsWith(href);
                return (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={cn(
                        isActive &&
                          'bg-primary! text-white! !hover:bg-primary/90! !hover:text-white!',
                      )}
                    >
                      <Link href={href} onClick={closeOnMobile}>
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                      </Link>
                    </SidebarMenuButton>
                    {badge && (
                      <SidebarMenuBadge
                        className={cn(
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-primary/15 text-primary',
                        )}
                      >
                        {badge}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <Link href="/provider/settings" onClick={closeOnMobile}>
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-3 space-y-2">
        <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white text-xs font-bold shrink-0">
            CB
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate">The Burger Co.</p>
            <p className="text-[11px] text-muted-foreground truncate">
              carol@example.com
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground text-xs"
          asChild
        >
          <Link href="/" onClick={closeOnMobile}>
            <ChevronLeft className="h-3.5 w-3.5" /> Back to Site
          </Link>
        </Button>
      </SidebarFooter>
    </>
  );
}

export default function ProviderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [hasProviderProfile, setHasProviderProfile] = useState(false);

  if (!hasProviderProfile) {
    return (
      <>
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-10 text-center">
          <div className="absolute inset-0 bg-[linear-gradient(140deg,hsl(var(--background))_0%,hsl(var(--muted))_52%,hsl(var(--background))_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(226,27,112,0.22),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(226,27,112,0.14),transparent_30%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-size-[32px_32px] opacity-40" />
          <div className="absolute -left-24 top-16 h-72 w-72 rounded-full bg-primary/18 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-primary/12 blur-3xl" />

          <div className="pointer-events-none absolute left-1/2 top-1/2 h-115 w-180 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(226,27,112,0.28)_0%,rgba(226,27,112,0.12)_40%,transparent_72%)] blur-2xl" />
        </div>

        <ProviderCreateModal
          open
          onClose={() => router.replace('/')}
          onSuccess={() => setHasProviderProfile(true)}
        />
      </>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar variant="inset" collapsible="offcanvas">
        <ProviderSidebarContent />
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
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white text-xs font-bold">
              CB
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-5 md:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
