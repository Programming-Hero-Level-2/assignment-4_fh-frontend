'use client';

import { Skeleton } from '@/components/ui/skeleton';

function SkeletonCard() {
  return (
    <div className="rounded-2xl border bg-card p-5 flex flex-col gap-3 shadow-sm">
      <div className="flex items-start gap-3">
        <Skeleton className="h-11 w-11 rounded-xl shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
          <Skeleton className="h-4 w-32" />
          <div className="flex gap-2">
            <Skeleton className="h-4 w-14 rounded-full" />
            <Skeleton className="h-4 w-8" />
          </div>
        </div>
      </div>
      <div className="flex gap-1">
        <Skeleton className="h-4 w-16 rounded-full" />
        <Skeleton className="h-4 w-14 rounded-full" />
      </div>
      <Skeleton className="h-3.5 w-3/4" />
      <div className="flex items-center gap-4 pt-1 border-t">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-3.5 w-14" />
        <Skeleton className="h-3.5 w-20" />
      </div>
      <div className="flex items-center justify-between pt-1 border-t">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-5 w-9 rounded-full" />
      </div>
    </div>
  );
}

export function RestaurantsSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      role="status"
      aria-label="Loading restaurants"
    >
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}

RestaurantsSkeleton.displayName = 'RestaurantsSkeleton';
