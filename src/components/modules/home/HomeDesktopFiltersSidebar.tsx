'use client';

import { SidebarFilters } from '@/components/customer/SidebarFilters';
import { useHomeFilterQueryParams } from '@/hooks/use-home-filter-query-params';
import type { PaginationType } from '@/types';

interface HomeDesktopFiltersSidebarProps {
  cuisineWithPagination: {
    cuisines: string[];
    pagination: PaginationType;
  };
}

export function HomeDesktopFiltersSidebar({
  cuisineWithPagination,
}: HomeDesktopFiltersSidebarProps) {
  const {
    isFiltering,
    filters,
    cuisinePageSize,
    handleFiltersChange,
    handleCuisinePageSizeChange,
    resetFilters,
  } = useHomeFilterQueryParams();

  return (
    <aside className="sticky top-24 hidden w-56 shrink-0 self-start lg:block xl:w-64">
      <SidebarFilters
        isFiltering={isFiltering}
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onResetAll={resetFilters}
        cuisinePageSize={cuisinePageSize}
        onCuisinePageSizeChange={handleCuisinePageSizeChange}
        cuisineWithPagination={cuisineWithPagination}
      />
    </aside>
  );
}
