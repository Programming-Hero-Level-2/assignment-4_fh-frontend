'use client';

import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

type ProviderMealsHeaderProps = {
  totalItems: number;
  onAddMeal: () => void;
};

export function ProviderMealsHeader({
  totalItems,
  onAddMeal,
}: ProviderMealsHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Meals Management</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {totalItems} items on your menu
        </p>
      </div>

      <Button
        onClick={onAddMeal}
        className="gap-2 rounded-md bg-primary text-white hover:bg-primary/90"
      >
        <Plus className="h-4 w-4" /> Add Meal
      </Button>
    </div>
  );
}

ProviderMealsHeader.displayName = 'ProviderMealsHeader';
