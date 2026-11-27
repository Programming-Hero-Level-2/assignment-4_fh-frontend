'use client';

import { useCallback, useMemo, useTransition } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { PaginationType } from '@/types';

type UsePaginationOptions = {
  scrollOnPageChange?: boolean;
};

function parsePositiveNumber(value: string | null, fallback: number) {
  const parsed = Number(value);

  if (Number.isNaN(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

export function usePagination(
  pagination?: PaginationType,
  options?: UsePaginationOptions,
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const scrollOnPageChange = options?.scrollOnPageChange ?? true;
  // `router.replace` alone gives no pending signal, so page writes run inside a
  // transition and consumers can show a loading state until the new page renders.
  const [isPageChanging, startTransition] = useTransition();
  const pageParam = 'page';
  const currentPage =
    pagination?.currentPage ??
    parsePositiveNumber(searchParams.get(pageParam), 1);
  const totalPages = pagination?.totalPages ?? 1;

  const nextPage =
    pagination?.next ?? (currentPage < totalPages ? currentPage + 1 : null);
  const prevPage =
    pagination?.prev ?? (currentPage > 1 ? currentPage - 1 : null);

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

  const handlePageChange = useCallback(
    (page: number) => {
      const normalizedPage = Math.min(
        Math.max(page, 1),
        Math.max(totalPages, 1),
      );

      updateQueryParams({
        page: normalizedPage > 1 ? String(normalizedPage) : null,
      });
    },
    [totalPages, updateQueryParams],
  );

  const paginationState = useMemo(
    () => ({
      totalItems: pagination?.totalItems,
      totalPages,
      currentPage,
      next: nextPage,
      prev: prevPage,
      hasNext: nextPage !== null,
      hasPrev: prevPage !== null,
    }),
    [currentPage, nextPage, pagination?.totalItems, prevPage, totalPages],
  );

  return {
    ...paginationState,
    handlePageChange,
    isPageChanging,
  };
}
