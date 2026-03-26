import { Skeleton } from '@/components/ui/skeleton';
import { Container } from '@/components/shared/Container';

export function FullPageSkeleton() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section Skeleton */}
      <div className="bg-linear-to-br from-primary/10 to-primary/5 py-16 md:py-20">
        <Container>
          <div className="max-w-2xl space-y-4">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-2/3" />
            <div className="flex gap-2 mt-6">
              <Skeleton className="h-10 w-48" />
              <Skeleton className="h-10 w-12" />
            </div>
          </div>
        </Container>
      </div>

      <main className="flex-1 bg-muted/30">
        <Container className="py-10">
          <div className="flex items-start gap-8">
            {/* Sidebar Skeleton */}
            <div className="hidden lg:block w-64 shrink-0">
              <div className="sticky top-24 rounded-2xl border bg-card shadow-sm p-4 space-y-5">
                {/* Header */}
                <div className="border-b pb-3">
                  <Skeleton className="h-5 w-16" />
                </div>

                {/* Filter sections */}
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    {Array.from({ length: 3 }).map((_, jdx) => (
                      <Skeleton key={jdx} className="h-4 w-full" />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Main Content Skeleton */}
            <div className="min-w-0 flex-1 space-y-10">
              {/* Categories Section */}
              <div className="border-b pb-10">
                <Skeleton className="h-6 w-40 mb-5" />
                <div className="flex gap-3">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-24 w-24 rounded-lg" />
                  ))}
                </div>
              </div>

              {/* Featured Section */}
              <div className="border-b pb-10">
                <div className="mb-5">
                  <Skeleton className="h-6 w-40 mb-1" />
                  <Skeleton className="h-4 w-56" />
                </div>
                <div className="flex gap-4 overflow-hidden">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton
                      key={idx}
                      className="h-48 w-64 rounded-lg shrink-0"
                    />
                  ))}
                </div>
              </div>

              {/* Restaurants Section */}
              <div>
                <Skeleton className="h-6 w-48 mb-5" />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border bg-card overflow-hidden shadow-sm"
                    >
                      <Skeleton className="h-44 w-full" />
                      <div className="p-4 space-y-3">
                        <div className="flex gap-1.5">
                          <Skeleton className="h-5 w-12 rounded-full" />
                          <Skeleton className="h-5 w-12 rounded-full" />
                        </div>
                        <Skeleton className="h-5 w-3/4" />
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-4 w-12" />
                          <Skeleton className="h-4 w-16" />
                        </div>
                        <div className="flex items-center gap-3">
                          <Skeleton className="h-4 w-16" />
                          <Skeleton className="h-4 w-16" />
                          <Skeleton className="h-4 w-16" />
                        </div>
                        <Skeleton className="h-4 w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}
