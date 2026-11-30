import { Container } from '@/components/shared/Container';
import { Skeleton } from '@/components/ui/skeleton';

export default function CheckoutLoading() {
  return (
    <div role="status" aria-label="Loading checkout" aria-busy="true">
      <Container className="py-8 max-w-5xl">
        <Skeleton className="h-8 w-24 rounded-md mb-6" />

        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-32 rounded-md" />
            <Skeleton className="h-4 w-64 rounded-md" />
          </div>
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="rounded-2xl border bg-card p-6 space-y-4">
              <Skeleton className="h-5 w-36 rounded-md" />
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>

            <div className="rounded-2xl border bg-card p-6 space-y-4">
              <Skeleton className="h-5 w-32 rounded-md" />
              <Skeleton className="h-16 w-full rounded-xl" />
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="sticky top-24 rounded-2xl border bg-card shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b bg-muted/50 space-y-2">
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-3 w-24 rounded-md" />
              </div>

              <div className="p-4 space-y-3">
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-5/6 rounded-md" />
              </div>

              <div className="p-4 space-y-3 border-t">
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-5 w-full rounded-md" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
