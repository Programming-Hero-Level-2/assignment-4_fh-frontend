'use client';

import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

type ProviderCategoriesHeaderProps = {
  onAddCategory: () => void;
};

export function ProviderCategoriesHeader({
  onAddCategory,
}: ProviderCategoriesHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Meal Categories</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Organise your menu by grouping meals into categories
        </p>
      </div>
      <Button
        onClick={onAddCategory}
        className="gap-2 rounded-xl bg-primary text-white hover:bg-primary/90"
      >
        <Plus className="h-4 w-4" />
        Add Category
      </Button>
    </div>
  );
}
