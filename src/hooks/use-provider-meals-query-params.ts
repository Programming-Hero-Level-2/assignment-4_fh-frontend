'use client';

import { useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  normalizeMealFlagFilter,
  normalizeMealStatusFilter,
  type MealFlagFilter,
  type MealStatusFilter,
} from '@/components/modules/provider/meals/lib/query-params';

function updateSearchParams(
  searchParams: URLSearchParams,
  updates: Record<string, string | null>,
) {
  Object.entries(updates).forEach(([key, value]) => {
    if (!value) {
      searchParams.delete(key);
      return;
    }

    searchParams.set(key, value);
  });

  return searchParams;
}

export function useProviderMealsQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isUpdating, startTransition] = useTransition();

  const search = searchParams.get('search') ?? '';
  const statusFilter = normalizeMealStatusFilter(
    searchParams.get('status') ?? undefined,
  );
  const vegetarianFilter = normalizeMealFlagFilter(
    searchParams.get('isVeg') ?? undefined,
  );
  const bestSellerFilter = normalizeMealFlagFilter(
    searchParams.get('bestSeller') ?? undefined,
  );

  const syncQueryParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    updateSearchParams(params, updates);

    const queryString = params.toString();

    startTransition(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  };

  const handleSearchChange = (value: string) => {
    syncQueryParams({
      search: value.trim() ? value : null,
      page: null,
    });
  };

  const handleStatusChange = (value: MealStatusFilter) => {
    syncQueryParams({
      status: value === 'ALL' ? null : value,
      page: null,
    });
  };

  const handleVegetarianChange = (value: MealFlagFilter) => {
    syncQueryParams({
      isVeg: value === 'ALL' ? null : value,
      page: null,
    });
  };

  const handleBestSellerChange = (value: MealFlagFilter) => {
    syncQueryParams({
      bestSeller: value === 'ALL' ? null : value,
      page: null,
    });
  };

  const handleResetFilters = () => {
    syncQueryParams({
      search: null,
      status: null,
      isVeg: null,
      bestSeller: null,
      page: null,
    });
  };

  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter !== 'ALL' ||
    vegetarianFilter !== 'ALL' ||
    bestSellerFilter !== 'ALL';

  return {
    isUpdating,
    search,
    statusFilter,
    vegetarianFilter,
    bestSellerFilter,
    hasActiveFilters,
    handleSearchChange,
    handleStatusChange,
    handleVegetarianChange,
    handleBestSellerChange,
    handleResetFilters,
  };
}
