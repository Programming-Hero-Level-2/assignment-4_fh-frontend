import { Skeleton } from '@/components/ui/skeleton';

export function RestaurantCardSkeleton() {
  return (
    <div className="rounded-2xl border bg-card overflow-hidden shadow-sm">
      {/* Image Skeleton */}
      <Skeleton className="h-44 w-full" />

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Badge skeletons */}
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-12 rounded-full" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>

        {/* Name */}
        <Skeleton className="h-5 w-3/4" />

        {/* Rating and reviews */}
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-16" />
        </div>

        {/* Info row */}
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 w-16" />
        </div>

        {/* Cuisines */}
        <Skeleton className="h-4 w-full" />
      </div>
    </div>
  );
}

export function RestaurantCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <RestaurantCardSkeleton key={idx} />
      ))}
    </div>
  );
}
