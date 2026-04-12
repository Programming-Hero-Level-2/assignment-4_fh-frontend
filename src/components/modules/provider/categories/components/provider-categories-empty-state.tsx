'use client';

import { Button } from '@/components/ui/button';
import { Plus, Tag } from 'lucide-react';

type ProviderCategoriesEmptyStateProps = {
  onAddCategory: () => void;
};

export function ProviderCategoriesEmptyState({
  onAddCategory,
}: ProviderCategoriesEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed bg-card py-20 text-center">
      <Tag className="mb-4 h-10 w-10 text-muted-foreground" />
      <p className="font-semibold text-foreground">No categories yet</p>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">
        Add your first category to start organising your menu
      </p>
      <Button
        onClick={onAddCategory}
        className="gap-2 rounded-xl bg-primary text-white"
      >
        <Plus className="h-4 w-4" />
        Add Category
      </Button>
    </div>
  );
}
