'use client';

import { useCallback, useMemo, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { CuisineStatus } from '@/types/cuisine';

const CUISINE_STATUS_FILTERS = ['ALL', 'ACTIVE', 'INACTIVE'] as const;

export type CuisineStatusFilter = (typeof CUISINE_STATUS_FILTERS)[number];

function parsePositiveNumber(value: string | null, fallback: number) {
  const parsed = Number(value);

  if (Number.isNaN(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

function normalizeStatusFilter(value: string | null): CuisineStatusFilter {
  if (value === 'ACTIVE' || value === 'INACTIVE' || value === 'ALL') {
    return value;
  }

  return 'ALL';
}

export function useAdminCuisineQueryParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isUpdating, startTransition] = useTransition();

  const search = searchParams.get('search') ?? '';
  const statusFilter = normalizeStatusFilter(searchParams.get('status'));
  const currentPage = parsePositiveNumber(searchParams.get('page'), 1);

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

  const handleSearchChange = useCallback(
    (value: string) => {
      updateQueryParams({
        search: value.trim() ? value : null,
        page: null,
      });
    },
    [updateQueryParams],
  );

  const handleStatusChange = useCallback(
    (value: CuisineStatusFilter) => {
      updateQueryParams({
        status: value === 'ALL' ? null : value,
        page: null,
      });
    },
    [updateQueryParams],
  );

  const handlePageChange = useCallback(
    (page: number) => {
      const normalizedPage = Math.max(page, 1);

      updateQueryParams({
        page: normalizedPage > 1 ? String(normalizedPage) : null,
      });
    },
    [updateQueryParams],
  );

  const resetFilters = useCallback(() => {
    updateQueryParams({
      search: null,
      status: null,
      page: null,
    });
  }, [updateQueryParams]);

  return {
    isUpdating,
    search,
    handleSearchChange,
    statusFilter,
    currentPage,
    handleStatusChange,
    handlePageChange,
    resetFilters,
  };
}
