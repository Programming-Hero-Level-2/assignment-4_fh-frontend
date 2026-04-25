import { Skeleton } from '@/components/ui/skeleton';

type ProviderMealsGridSkeletonProps = {
  count?: number;
};

export function ProviderMealsGridSkeleton({
  count = 8,
}: ProviderMealsGridSkeletonProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={`meal-skeleton-${index}`}
          className="overflow-hidden rounded-2xl border bg-card"
        >
          <Skeleton className="h-40 w-full rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-8 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProviderMealsPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-9 w-28 rounded-md" />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={`summary-skeleton-${index}`}
            className="rounded-xl border bg-card p-4"
          >
            <Skeleton className="mx-auto h-7 w-14" />
            <Skeleton className="mx-auto mt-2 h-3 w-20" />
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <Skeleton className="h-9 w-full max-w-sm rounded-md" />
        <Skeleton className="ml-auto h-9 w-24 rounded-md" />
      </div>

      <ProviderMealsGridSkeleton />
    </div>
  );
}

ProviderMealsGridSkeleton.displayName = 'ProviderMealsGridSkeleton';
ProviderMealsPageSkeleton.displayName = 'ProviderMealsPageSkeleton';
