'use client';

import { Skeleton } from '@/components/ui/skeleton';

function SkeletonRow() {
  return (
    <tr className="border-b last:border-0">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <Skeleton className="h-8 w-8 rounded-full shrink-0" />
          <div className="space-y-1.5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-3.5 w-20" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-5 w-16 rounded-full" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-3.5 w-6" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-3.5 w-24" />
      </td>
      <td className="px-5 py-3.5">
        <Skeleton className="h-5 w-16 rounded-full" />
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-1">
          <Skeleton className="h-7 w-7 rounded-lg" />
          <Skeleton className="h-7 w-7 rounded-lg" />
        </div>
      </td>
    </tr>
  );
}

export function UsersTableSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div
      className="rounded-2xl border bg-card shadow-sm overflow-hidden"
      role="status"
      aria-label="Loading users"
    >
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-muted-foreground border-b bg-muted/40">
              <th className="text-left px-5 py-3 font-medium">User</th>
              <th className="text-left px-5 py-3 font-medium">Phone</th>
              <th className="text-left px-5 py-3 font-medium">Role</th>
              <th className="text-left px-5 py-3 font-medium">Orders</th>
              <th className="text-left px-5 py-3 font-medium">Joined</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="text-left px-5 py-3 font-medium">Actions</th>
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

UsersTableSkeleton.displayName = 'UsersTableSkeleton';
