import type { ProviderMeal } from '@/services/meal';
import type { MealCategory } from '@/types/meal-category';

export type MealFormValues = {
  name: string;
  description: string;
  price: string;
  category: string;
  preparationTime: string;
  discount: string;
  discountType: 'NONE' | 'PERCENTAGE' | 'FIXED';
  isVeg: boolean;
  isBestSeller: boolean;
};

export type MealCategoryOption = Pick<MealCategory, 'id' | 'name'>;

export type AvailabilityChange = {
  meal: ProviderMeal;
  nextValue: boolean;
};

export type MealStats = {
  totalItems: number;
  categories: number;
  vegItems: number;
  bestSellers: number;
};
