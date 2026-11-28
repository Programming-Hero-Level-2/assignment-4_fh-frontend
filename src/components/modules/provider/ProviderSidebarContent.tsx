'use client';

import { Logo } from '@/components/shared/Logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import {
  ChevronLeft,
  LayoutDashboard,
  Settings,
  ShoppingBag,
  Tag,
  User,
  UtensilsCrossed,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/provider', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/provider/orders', label: 'Orders', icon: ShoppingBag, badge: '3' },
  { href: '/provider/meals', label: 'Meals', icon: UtensilsCrossed },
  { href: '/provider/categories', label: 'Categories', icon: Tag },
  { href: '/provider/profile', label: 'Profile', icon: User },
];

export const ProviderSidebarContent = ({
  provider,
}: {
  provider?: { name?: string; email?: string };
}) => {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();
  const closeOnMobile = () => {
    if (isMobile) setOpenMobile(false);
  };
  const displayName = provider?.name?.substring(0, 2) || 'CB';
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
            {displayName}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate">{provider?.name || 'The Burger Co.'}</p>
            <p className="text-[11px] text-muted-foreground truncate">
              {provider?.email || 'carol@example.com'}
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
};
ProviderSidebarContent.displayName = 'ProviderSidebarContent';
