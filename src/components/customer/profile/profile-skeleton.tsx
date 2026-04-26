'use client';

import { Skeleton } from '@/components/ui/skeleton';
import { Container } from '@/components/shared/Container';

export function CustomerProfileSkeleton() {
  return (
    <Container className="py-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8 space-y-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* LEFT: Identity Card */}
        <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
          {/* Cover */}
          <Skeleton className="h-24 w-full" />

          <div className="px-5 pb-5">
            {/* Avatar */}
            <div className="-mt-8 mb-4">
              <Skeleton className="h-16 w-16 rounded-full" />
            </div>

            {/* Name & Email */}
            <div className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-3 w-40" />
            </div>

            {/* Divider */}
            <div className="my-4">
              <Skeleton className="h-px w-full" />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-2">
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
            </div>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="lg:col-span-2 space-y-5">
          {/* Title + Button */}
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-8 w-28 rounded-xl" />
          </div>

          {/* Profile Details Card */}
          <div className="rounded-2xl border bg-card shadow-sm divide-y overflow-hidden">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4">
                <Skeleton className="h-9 w-9 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-20" />
                  <Skeleton className="h-4 w-40" />
                </div>
              </div>
            ))}
          </div>

          {/* Change Password Section */}
          <div className="space-y-4">
            <Skeleton className="h-5 w-40" />

            <div className="rounded-2xl border bg-card shadow-sm p-5 space-y-4">
              <Skeleton className="h-10 w-full rounded-xl" />

              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>

              <div className="flex justify-end">
                <Skeleton className="h-10 w-36 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}