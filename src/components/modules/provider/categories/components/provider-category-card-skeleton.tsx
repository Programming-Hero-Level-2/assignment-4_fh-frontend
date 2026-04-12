'use client';

import { Skeleton } from '@/components/ui/skeleton';

export function ProviderCategoryCardSkeleton() {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <Skeleton className="h-11 w-11 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2 pr-14">
          <Skeleton className="h-4 w-2/3" />
          <div className="flex flex-wrap gap-1.5">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>

      <div className="mt-5 flex items-center justify-between border-t pt-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-10 rounded-full" />
      </div>
    </div>
  );
}
