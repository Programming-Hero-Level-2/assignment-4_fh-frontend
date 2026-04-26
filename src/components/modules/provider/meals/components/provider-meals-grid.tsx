'use client';

import type { ProviderMeal } from '@/services/meal';
import { ProviderMealsEmptyState } from './provider-meals-empty-state';
import { ProviderMealsGridSkeleton } from './provider-meals-skeleton';
import { ProviderMealCard } from './provider-meal-card';

type ProviderMealsGridProps = {
  meals: ProviderMeal[];
  isLoading: boolean;
  onEdit: (meal: ProviderMeal) => void;
  onDelete: (meal: ProviderMeal) => void;
  onToggleAvailability: (meal: ProviderMeal, nextValue: boolean) => void;
  onAddMeal: () => void;
};

export function ProviderMealsGrid({
  meals,
  isLoading,
  onEdit,
  onDelete,
  onToggleAvailability,
  onAddMeal,
}: ProviderMealsGridProps) {
  if (isLoading) {
    return <ProviderMealsGridSkeleton />;
  }

  if (meals?.length === 0) {
    return <ProviderMealsEmptyState onAddMeal={onAddMeal} />;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 ">
      {meals?.map((meal) => (
        <ProviderMealCard
          key={meal.id}
          meal={meal}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleAvailability={onToggleAvailability}
        />
      ))}
    </div>
  );
}

ProviderMealsGrid.displayName = 'ProviderMealsGrid';
