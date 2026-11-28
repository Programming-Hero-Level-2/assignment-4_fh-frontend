'use client';

import { Skeleton } from '@/components/ui/skeleton';

function SkeletonRow() {
  return (
    <tr className="border-b last:border-0">
      <td className="px-5 py-3.5">
        <Skeleton className="h-5 w-16 rounded-md" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-3.5 w-24" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-3.5 w-24" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-3.5 w-24" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-3.5 w-32" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-3.5 w-16" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-5 w-16 rounded-full" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-7 w-14 rounded-lg" />
      </td>
    </tr>
  );
}

export function OrderTableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div
      className="rounded-2xl border bg-card shadow-sm overflow-hidden"
      role="status"
      aria-label="Loading orders"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted-foreground border-b bg-muted/40">
              <th className="text-left px-5 py-3 font-medium">No.</th>
              <th className="text-left px-5 py-3 font-medium">Order ID</th>
              <th className="text-left px-5 py-3 font-medium">Restaurant</th>
              <th className="text-left px-5 py-3 font-medium">Date</th>
              <th className="text-left px-5 py-3 font-medium">Items</th>
              <th className="text-left px-5 py-3 font-medium">Total</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="text-left px-5 py-3 font-medium">View</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, index) => (
              <SkeletonRow key={index} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

OrderTableSkeleton.displayName = 'OrderTableSkeleton';
