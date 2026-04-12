import type { MealCategory } from '@/types/meal-category';
import type { ProviderCategory } from './types';

export const DEFAULT_CATEGORY_ICON = '🍽️';

export const mapMealCategoryToProviderCategory = (
  item: MealCategory,
): ProviderCategory => ({
  id: item.id,
  name: item.name,
  description: item.description,
  isActive: item.status === 'ACTIVE',
  status: item.status,
});
