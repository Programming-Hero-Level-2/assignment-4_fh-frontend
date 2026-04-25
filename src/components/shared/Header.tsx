'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  User,
  Search,
  ChevronDown,
  UtensilsCrossed,
  Loader2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useHomeFilterQueryParams } from '@/hooks/use-home-filter-query-params';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/shared/Logo';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Container } from '@/components/shared/Container';
import { useCart } from '@/store/cart-context';

export function Header() {
  const { totalItems, toggleCart } = useCart();
  const { isFiltering, search, handleSearchChange } =
    useHomeFilterQueryParams();
  const [localSearch, setLocalSearch] = useState(search);

  // Debounce search updates (300ms delay)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== search) {
        handleSearchChange(localSearch);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [localSearch, search, handleSearchChange]);

  const handleClear = () => {
    setLocalSearch('');
    handleSearchChange('');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-backdrop-filter:bg-background/60 transition-colors">
      <Container>
        <div className="flex h-16 items-center gap-4">
          {/* Logo */}
          <Logo className="mr-2 shrink-0" />

          {/* Search Bar */}
          <div className="relative hidden flex-1 md:flex max-w-xl">
            {isFiltering ? (
              <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none animate-spin" />
            ) : (
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            )}
            <Input
              value={localSearch}
              onChange={(event) => setLocalSearch(event.target.value)}
              placeholder="Search restaurants, cuisines..."
              className="pl-9 pr-9 h-9 rounded-full border-border bg-muted/50 focus-visible:bg-background transition-colors"
            />
            {localSearch && (
              <button
                onClick={handleClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Right Actions */}
          <div className="ml-auto flex items-center gap-1">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Provider Link */}
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:flex gap-1.5 items-center text-muted-foreground hover:text-foreground"
              asChild
            >
              <Link href="/provider">
                <UtensilsCrossed className="h-4 w-4" />
                <span className="text-xs font-medium">Partner</span>
              </Link>
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="hidden md:inline-flex"
              asChild
            >
              <Link href="/provider?createProfile=1">Test Provider Setup</Link>
            </Button>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 relative"
              onClick={() => toggleCart()}
              aria-label={`Cart with ${totalItems} items`}
            >
              <ShoppingCart className="h-4 w-4" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 h-4 min-w-4 rounded-full p-0 flex items-center justify-center text-[10px] leading-none bg-primary text-white border-0">
                  {totalItems > 9 ? '9+' : totalItems}
                </Badge>
              )}
            </Button>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-9 gap-1.5 px-2 rounded-full"
                  aria-label="User menu"
                >
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <User className="h-3.5 w-3.5" />
                  </div>
                  <ChevronDown className="h-3 w-3 text-muted-foreground hidden sm:block" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">Alice Johnson</p>
                  <p className="text-xs text-muted-foreground">
                    alice@example.com
                  </p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">My Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/orders">My Orders</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/provider">Provider Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/admin">Admin Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link
                    href="/auth/login"
                    className="text-destructive focus:text-destructive"
                  >
                    Sign Out
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="pb-3 md:hidden">
          <div className="relative w-full">
            {isFiltering ? (
              <Loader2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            ) : (
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            )}
            <Input
              value={localSearch}
              onChange={(event) => setLocalSearch(event.target.value)}
              placeholder="Search restaurants, cuisines..."
              className="h-9 w-full rounded-full border-border bg-muted/50 pl-9 pr-9 focus-visible:bg-background transition-colors"
            />
            {localSearch && (
              <button
                onClick={handleClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </Container>
    </header>
  );
}
