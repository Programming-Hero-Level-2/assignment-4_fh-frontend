'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { ProviderCategoryCardSkeleton } from './provider-category-card-skeleton';

export function ProviderCategoriesSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>

      <div className="flex flex-wrap gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={`summary-skeleton-${index}`}
            className="flex items-center gap-2 rounded-xl border border-border/70 bg-card/80 px-4 py-2.5 shadow-sm"
          >
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-9 w-full max-w-sm rounded-lg" />
        <Skeleton className="h-9 w-full rounded-lg sm:ml-auto sm:w-[180px]" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <ProviderCategoryCardSkeleton key={`category-card-skeleton-${index}`} />
        ))}
      </div>
    </div>
  );
}
