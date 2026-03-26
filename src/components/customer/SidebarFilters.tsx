'use client';

import { useEffect, useMemo } from 'react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Loader2, RotateCcw, X } from 'lucide-react';
import { Form } from '@/components/ui/form';
import type { HomeFilters } from '@/components/modules/home/home.types';
import { useForm, useWatch } from 'react-hook-form';
import { SidebarCategoryFilterSection } from '@/components/customer/sidebar-filters/SidebarCategoryFilterSection';
import { SidebarDietFilterSection } from '@/components/customer/sidebar-filters/SidebarDietFilterSection';
import { SidebarPriceFilterSection } from '@/components/customer/sidebar-filters/SidebarPriceFilterSection';
import { SidebarRatingFilterSection } from '@/components/customer/sidebar-filters/SidebarRatingFilterSection';
import type { PaginationType } from '@/types';

interface SidebarFiltersProps {
  isFiltering?: boolean;
  filters: HomeFilters;
  onFiltersChange: (filters: HomeFilters) => void;
  onResetAll?: () => void;
  cuisinePageSize?: number;
  onCuisinePageSizeChange?: (size: number) => void;
  cuisineWithPagination: {
    cuisines: string[];
    pagination: PaginationType;
  };
}

function areFiltersEqual(a: HomeFilters, b: HomeFilters) {
  return (
    a.isVeg === b.isVeg &&
    a.maxDeliveryTime === b.maxDeliveryTime &&
    a.category.join('|') === b.category.join('|') &&
    a.priceRange.join('|') === b.priceRange.join('|') &&
    a.rating.join('|') === b.rating.join('|')
  );
}

export function SidebarFilters({
  isFiltering = false,
  filters,
  onFiltersChange,
  onResetAll,
  cuisinePageSize,
  onCuisinePageSizeChange,
  cuisineWithPagination,
}: SidebarFiltersProps) {
  const form = useForm<HomeFilters>({
    defaultValues: filters,
  });

  const watchedFilters = useWatch({ control: form.control });
  const currentFilters = useMemo<HomeFilters>(
    () => ({
      category: watchedFilters?.category ?? filters.category,
      priceRange: watchedFilters?.priceRange ?? filters.priceRange,
      rating: watchedFilters?.rating ?? filters.rating,
      isVeg: watchedFilters?.isVeg ?? filters.isVeg,
      maxDeliveryTime:
        watchedFilters?.maxDeliveryTime ?? filters.maxDeliveryTime,
    }),
    [
      filters.category,
      filters.isVeg,
      filters.maxDeliveryTime,
      filters.priceRange,
      filters.rating,
      watchedFilters?.category,
      watchedFilters?.isVeg,
      watchedFilters?.maxDeliveryTime,
      watchedFilters?.priceRange,
      watchedFilters?.rating,
    ],
  );
  const maxDeliveryTime = currentFilters.maxDeliveryTime;

  useEffect(() => {
    form.reset(filters);
  }, [filters, form]);

  useEffect(() => {
    if (!form.formState.isDirty) {
      return;
    }

    if (!areFiltersEqual(currentFilters, filters)) {
      onFiltersChange(currentFilters);
    }
  }, [currentFilters, filters, form.formState.isDirty, onFiltersChange]);

  const resetAll = () => {
    const nextFilters: HomeFilters = {
      category: [],
      priceRange: [],
      rating: [],
      isVeg: false,
      maxDeliveryTime: 30,
    };

    form.reset(nextFilters);

    if (onResetAll) {
      onResetAll();
      return;
    }

    onFiltersChange(nextFilters);
  };

  const hasActiveFilters = useMemo(
    () =>
      currentFilters.category.length > 0 ||
      currentFilters.priceRange.length > 0 ||
      currentFilters.rating.length > 0 ||
      currentFilters.isVeg ||
      maxDeliveryTime < 60 ||
      (cuisineWithPagination?.pagination?.currentPage ?? 1) > 1,
    [
      currentFilters,
      maxDeliveryTime,
      cuisineWithPagination?.pagination?.currentPage,
    ],
  );

  const updateDeliveryTime = (nextMaxDeliveryTime: number) => {
    form.setValue('maxDeliveryTime', nextMaxDeliveryTime, {
      shouldDirty: true,
    });
  };

  return (
    <aside className="sticky top-24">
      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden flex flex-col max-h-[calc(100vh-7rem)]">
        {/* ── Fixed Header ── */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b bg-muted/40 shrink-0">
          <h2 className="text-sm font-semibold text-foreground">Filters</h2>
          <div className="flex items-center gap-2">
            {isFiltering && (
              <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" />
                Updating...
              </span>
            )}
            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-primary hover:text-primary/80 gap-1 px-2"
                onClick={resetAll}
                disabled={isFiltering}
              >
                <RotateCcw className="h-3 w-3" />
                Reset all
              </Button>
            )}
          </div>
        </div>

        {/* ── Scrollable body ── */}
        <div className="overflow-y-auto scrollbar-thin flex-1">
          <Form {...form}>
            <form className="p-4 space-y-5">
              <SidebarPriceFilterSection />

              <Separator />

              <SidebarRatingFilterSection />

              <Separator />

              <SidebarDietFilterSection />

              <Separator />

              {/* Delivery Time */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Max Delivery Time
                  </h3>
                  {maxDeliveryTime < 60 && (
                    <button
                      type="button"
                      onClick={() => updateDeliveryTime(60)}
                      className="flex items-center gap-0.5 text-[10px] text-muted-foreground transition-colors hover:text-primary"
                    >
                      <X className="h-2.5 w-2.5" /> Clear
                    </button>
                  )}
                </div>
                <div className="px-1">
                  <Slider
                    min={15}
                    max={60}
                    step={5}
                    value={[maxDeliveryTime]}
                    onValueChange={([value]) => updateDeliveryTime(value)}
                    className="**:[[role=slider]]:border-primary **:[[role=slider]]:bg-primary"
                  />
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>15 min</span>
                    <span className="font-semibold text-primary">
                      {maxDeliveryTime} min
                    </span>
                    {/* <span>60 min</span> */}
                  </div>
                </div>
              </div>

              <Separator />

              <SidebarCategoryFilterSection
                cuisines={cuisineWithPagination?.cuisines}
                pagination={cuisineWithPagination?.pagination}
                visibleCount={cuisinePageSize}
                onVisibleCountChange={onCuisinePageSizeChange}
              />
            </form>
          </Form>
        </div>
      </div>
    </aside>
  );
}
