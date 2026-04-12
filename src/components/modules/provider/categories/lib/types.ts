import type { PaginationType } from '@/types';
import type { MealCategoryStatus } from '@/types/meal-category';

export type ProviderCategory = {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  status: MealCategoryStatus;
};

export type ProviderCategoryFormValues = {
  name: string;
  description: string;
};

export type ProviderCategoryStatusFilter = 'ALL' | MealCategoryStatus;

export type ProviderCategoriesPagination = PaginationType;
