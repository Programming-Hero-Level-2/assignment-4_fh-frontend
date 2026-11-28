'use client';

import { use, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Header } from '@/components/shared/Header';
import { Footer } from '@/components/shared/Footer';
import { CartDrawer } from '@/components/customer/CartDrawer';
import { Container } from '@/components/shared/Container';
import { RestaurantCard } from '@/components/customer/RestaurantCard';
import { SidebarFilters } from '@/components/customer/SidebarFilters';
import { Pagination } from '@/components/customer/Pagination';
import { categories, restaurants } from '@/data/mock-data';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

interface Filters {
  category: string[];
  priceRange: string[];
  rating: number[];
  isVeg: boolean;
  maxDeliveryTime: number;
}

const PAGE_SIZE = 8;

const cuisineWithPagination = {
  cuisines: categories.map((category) => category.name),
  pagination: {
    totalItems: categories.length,
    totalPages: 1,
    currentPage: 1,
    next: null,
    prev: null,
  },
};

export default function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const category = categories.find((c) => c.slug === slug);

  const defaultFilters: Filters = {
    category: [slug],
    priceRange: [],
    rating: [],
    isVeg: false,
    maxDeliveryTime: 60,
  };

  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);

  const activeFilterCount =
    filters.priceRange.length +
    filters.rating.length +
    (filters.isVeg ? 1 : 0) +
    (filters.maxDeliveryTime < 60 ? 1 : 0);

  const filtered = useMemo(
    () =>
      restaurants.filter((r) => {
        if (!(r.categories ?? []).includes(slug)) return false;
        if (
          filters.priceRange.length > 0 &&
          !filters.priceRange.includes(r.priceRange ?? '')
        )
          return false;
        if (
          filters.rating.length > 0 &&
          !filters.rating.some((rat) => r.rating >= rat)
        )
          return false;
        if (filters.isVeg && !r.isVeg) return false;
        const mins = parseInt(r.deliveryTime.split('-')[1] ?? '60');
        if (mins > filters.maxDeliveryTime) return false;
        return true;
      }),
    [filters, slug],
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleFiltersChange = (newFilters: Filters) => {
    setFilters({ ...newFilters, category: [slug] });
    setCurrentPage(1);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      {/* Hero banner */}
      <section className="relative overflow-hidden bg-linear-to-br from-[#E21B70] via-[#c8185f] to-[#ff5fa0] text-white">
        {category?.image && (
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url('${category.image}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.18,
            }}
          />
        )}
        <Container className="relative py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <div className="flex items-center gap-4">
            {category && (
              <div className="h-16 w-16 rounded-2xl overflow-hidden border-2 border-white/30 shrink-0">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-3xl bg-white/20">
                    {category.icon}
                  </div>
                )}
              </div>
            )}
            <div>
              <h1 className="text-3xl font-black tracking-tight">
                {category?.name ?? slug} Restaurants
              </h1>
              <p className="text-white/70 text-sm mt-1">
                {filtered.length} restaurant{filtered.length !== 1 ? 's' : ''}{' '}
                available
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Main content */}
      <main className="flex-1 bg-muted/30">
        <Container className="py-10">
          <div className="flex gap-8 items-start">
            {/* Sticky Sidebar */}
            <div className="hidden lg:block w-56 xl:w-64 shrink-0 sticky top-24 self-start">
              <SidebarFilters
                filters={filters}
                onFiltersChange={handleFiltersChange}
                cuisineWithPagination={cuisineWithPagination}
              />
            </div>

            {/* Restaurant grid */}
            <div className="flex-1 min-w-0">
              {/* Mobile filter bar */}
              <div className="flex items-center justify-between mb-6 lg:hidden">
                <p className="text-sm text-muted-foreground">
                  {filtered.length} restaurant{filtered.length !== 1 ? 's' : ''}
                </p>
                <Sheet open={filterSheetOpen} onOpenChange={setFilterSheetOpen}>
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 relative"
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                      Filters
                      {activeFilterCount > 0 && (
                        <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                          {activeFilterCount}
                        </span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-72 p-0 flex flex-col">
                    <SheetHeader className="px-4 py-3 border-b">
                      <SheetTitle className="text-base">Filters</SheetTitle>
                    </SheetHeader>
                    <div className="flex-1 overflow-y-auto pl-3 pr-3 py-3">
                      <SidebarFilters
                        filters={filters}
                        onFiltersChange={(f) => {
                          handleFiltersChange(f);
                          setFilterSheetOpen(false);
                        }}
                        cuisineWithPagination={cuisineWithPagination}
                      />
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              {paginated.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center rounded-2xl border bg-card">
                  <div className="text-5xl mb-4">🔍</div>
                  <h3 className="text-lg font-semibold">
                    No restaurants found
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                    Try adjusting your filters
                  </p>
                  <Button
                    variant="outline"
                    className="mt-5 border-primary text-primary hover:bg-primary/10"
                    onClick={() => setFilters(defaultFilters)}
                  >
                    Clear filters
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {paginated.map((restaurant) => (
                    <RestaurantCard
                      key={restaurant.id}
                      restaurant={{
                        ...restaurant,
                        slug: restaurant.slug ?? restaurant.id,
                        cover: restaurant.image,
                        cuisines: restaurant.cuisine,
                        minimumOrder: restaurant.minOrder,
                      }}
                    />
                  ))}
                </div>
              )}

              {totalPages > 1 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={(page) => {
                    setCurrentPage(page);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="mt-10"
                />
              )}
            </div>
          </div>
        </Container>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
