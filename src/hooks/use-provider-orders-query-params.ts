'use client';

import { useCallback, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  normalizeOrderStatusFilter,
  type OrderStatusFilter,
} from '@/components/provider/order/lib/query-params';

/**
 * Same URL-state pattern as `useProviderMealsQueryParams`: filters live in the
 * query string so the server page can read them, and every filter change drops
 * `page` so the user lands on page 1 of the new result set.
 */
export function useProviderOrdersQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // A transition wraps every URL write, so `isPending` stays true until the
  // server re-render for the new filter set has committed.
  const [isFiltering, startTransition] = useTransition();

  const statusFilter = normalizeOrderStatusFilter(searchParams.get('status'));
  const searchFilter = searchParams.get('search')?.trim() ?? '';
  const hasActiveFilters = statusFilter !== 'ALL' || searchFilter.length > 0;

  const syncQueryParams = useCallback(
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

  const handleStatusChange = useCallback(
    (value: OrderStatusFilter) => {
      syncQueryParams({
        status: value === 'ALL' ? null : value,
        page: null,
      });
    },
    [syncQueryParams],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      syncQueryParams({
        search: value.trim() ? value : null,
        page: null,
      });
    },
    [syncQueryParams],
  );

  const handleResetFilters = useCallback(() => {
    syncQueryParams({ status: null, search: null, page: null });
  }, [syncQueryParams]);

  return {
    statusFilter,
    searchFilter,
    hasActiveFilters,
    isFiltering,
    handleStatusChange,
    handleSearchChange,
    handleResetFilters,
  };
}
