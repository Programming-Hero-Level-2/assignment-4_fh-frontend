'use client';

import { Plus, UtensilsCrossed } from 'lucide-react';
import { Button } from '@/components/ui/button';

type ProviderMealsEmptyStateProps = {
  onAddMeal: () => void;
};

export function ProviderMealsEmptyState({
  onAddMeal,
}: ProviderMealsEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card py-20 text-center">
      <UtensilsCrossed className="mb-4 h-10 w-10 text-muted-foreground" />
      <p className="font-semibold text-foreground">No meals found</p>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">
        Add your first meal or try adjusting the filters
      </p>
      <Button
        onClick={onAddMeal}
        className="gap-2 rounded-xl bg-primary text-white"
      >
        <Plus className="h-4 w-4" />
        Add Meal
      </Button>
    </div>
  );
}

ProviderMealsEmptyState.displayName = 'ProviderMealsEmptyState';
