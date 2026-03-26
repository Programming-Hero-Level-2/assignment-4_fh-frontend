'use client';

import { Button } from '@/components/ui/button';
import { useHomeFilterQueryParams } from '@/hooks/use-home-filter-query-params';

export function HomeRestaurantsEmptyState() {
  const { resetFilters } = useHomeFilterQueryParams();

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border bg-card py-24 text-center">
      <div className="mb-4 text-5xl">🔍</div>
      <h3 className="text-lg font-semibold text-foreground">
        No restaurants found
      </h3>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">
        Try adjusting your filters or searching for something else
      </p>
      <Button
        variant="outline"
        className="mt-5 border-primary text-primary hover:bg-primary/10"
        onClick={resetFilters}
      >
        Clear all filters
      </Button>
    </div>
  );
}
