import { PaginationType } from '..';

export type MealCategoryStatus = 'ACTIVE' | 'INACTIVE';

export type MealCategory = {
  id: string;
  name: string;
  status: MealCategoryStatus;
  description?: string | null;
  imageUrl?: string | null;
};

export type CreateMealCategoryPayload = {
  name: string;
  status: MealCategoryStatus;
  slug?: string;
  description?: string | null;
  imageUrl?: string | null;
};

export type UpdateMealCategoryPayload = Partial<CreateMealCategoryPayload>;

export type MealCategoryListResponse = {
  code: number;
  success: boolean;
  mealCategories: MealCategory[];
  pagination: PaginationType;
};

export type MealCategoryQueryParams = {
  page: number;
  pageSize: number;
  name: string;
  status: MealCategoryStatus;
};
