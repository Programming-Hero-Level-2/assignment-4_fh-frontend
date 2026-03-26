'use client';

import { useCallback, useMemo, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { HOME_DEFAULT_FILTERS } from '@/components/modules/home/home.constants';
import type { HomeFilters } from '@/components/modules/home/home.types';
import { usePagination } from '@/hooks/use-pagination';

function parseStringList(value: string | null) {
  if (!value) {
    return [];
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseNumberList(value: string | null) {
  return parseStringList(value)
    .map((item) => Number(item))
    .filter((item) => !Number.isNaN(item));
}

function parsePositiveNumber(value: string | null, fallback: number) {
  const parsed = Number(value);

  if (Number.isNaN(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

export function useHomeFilterQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isFiltering, startTransition] = useTransition();

  // Parse filters from URL
  const filters = useMemo<HomeFilters>(() => {
    return {
      category: parseStringList(searchParams.get('cuisines')),
      priceRange: parseStringList(searchParams.get('priceRange')),
      rating: parseNumberList(searchParams.get('rating')),
      isVeg: searchParams.get('isVeg') === 'true',
      maxDeliveryTime: parsePositiveNumber(
        searchParams.get('maxDeliveryTime'),
        HOME_DEFAULT_FILTERS.maxDeliveryTime,
      ),
    };
  }, [searchParams]);

  const search = searchParams.get('search') ?? '';
  const cuisinePageSize = parsePositiveNumber(
    searchParams.get('cuisinePageSize'),
    10,
  );
  const { currentPage, handlePageChange } = usePagination();

  // Count active filters
  const activeFilterCount =
    filters.category.length +
    filters.priceRange.length +
    filters.rating.length +
    (filters.isVeg ? 1 : 0) +
    (filters.maxDeliveryTime < HOME_DEFAULT_FILTERS.maxDeliveryTime ? 1 : 0);

  // Update URL query params
  const updateQueryParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (!value) {
          params.delete(key);
          return;
        }

        params.set(key, value);
      });

      const queryString = params.toString();
      startTransition(() => {
        router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
          scroll: false,
        });
      });
    },
    [pathname, router, searchParams, startTransition],
  );

  const handleFiltersChange = useCallback(
    (nextFilters: HomeFilters) => {
      updateQueryParams({
        cuisines: nextFilters.category.length
          ? nextFilters.category.join(',')
          : null,
        priceRange: nextFilters.priceRange.length
          ? nextFilters.priceRange.join(',')
          : null,
        rating: nextFilters.rating.length ? nextFilters.rating.join(',') : null,
        isVeg: nextFilters.isVeg ? 'true' : null,
        maxDeliveryTime:
          nextFilters.maxDeliveryTime < HOME_DEFAULT_FILTERS.maxDeliveryTime
            ? String(nextFilters.maxDeliveryTime)
            : null,
        page: null,
      });
    },
    [updateQueryParams],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      updateQueryParams({
        search: value.trim() ? value : null,
        page: null,
      });
    },
    [updateQueryParams],
  );

  const resetFilters = useCallback(() => {
    updateQueryParams({
      category: null,
      cuisines: null,
      priceRange: null,
      rating: null,
      isVeg: null,
      maxDeliveryTime: null,
      search: null,
      page: null,
    });
  }, [updateQueryParams]);

  const handleCuisinePageSizeChange = useCallback(
    (nextPageSize: number) => {
      updateQueryParams({
        cuisinePageSize: nextPageSize > 10 ? String(nextPageSize) : null,
      });
    },
    [updateQueryParams],
  );

  return {
    isFiltering,

    // Filters & Search
    filters,
    search,
    activeFilterCount,

    // Pagination
    currentPage,
    handlePageChange,

    // Cuisine Carousel
    cuisinePageSize,
    handleCuisinePageSizeChange,

    // Handlers
    handleFiltersChange,
    handleSearchChange,
    resetFilters,
  };
}
