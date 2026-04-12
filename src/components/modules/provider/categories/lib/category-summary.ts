import type { ProviderCategory } from './types';

export const getProviderCategorySummary = (
  categories: ProviderCategory[],
  totalItems: number,
) => ({
  total: totalItems,
  active: categories.filter((category) => category.isActive).length,
  inactive: categories.filter((category) => !category.isActive).length,
});
