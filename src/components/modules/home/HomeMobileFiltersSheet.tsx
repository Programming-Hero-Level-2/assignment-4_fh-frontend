'use client';

import { SidebarFilters } from '@/components/customer/SidebarFilters';
import { Button } from '@/components/ui/button';
import { useHomeFilterQueryParams } from '@/hooks/use-home-filter-query-params';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import type { PaginationType } from '@/types';

interface HomeMobileFiltersSheetProps {
  cuisineWithPagination: {
    cuisines: string[];
    pagination: PaginationType;
  };
}

export function HomeMobileFiltersSheet({
  cuisineWithPagination,
}: HomeMobileFiltersSheetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const {
    isFiltering,
    filters,
    cuisinePageSize,
    activeFilterCount,
    handleFiltersChange,
    handleCuisinePageSizeChange,
    resetFilters,
  } = useHomeFilterQueryParams();
  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="relative flex items-center gap-2 lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-72 flex-col p-0">
        <SheetHeader className="border-b px-4 py-3">
          <SheetTitle className="text-base">Filters</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-3 py-3">
          <SidebarFilters
            isFiltering={isFiltering}
            filters={filters}
            onResetAll={() => {
              resetFilters();
              setIsOpen(false);
            }}
            cuisinePageSize={cuisinePageSize}
            onCuisinePageSizeChange={handleCuisinePageSizeChange}
            cuisineWithPagination={cuisineWithPagination}
            onFiltersChange={(nextFilters) => {
              handleFiltersChange(nextFilters);
              setIsOpen(false);
            }}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
