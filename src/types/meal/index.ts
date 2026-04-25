export type CreateMealType = {
  providerId?: string;
  name: string;
  slug?: string;
  status: 'AVAILABLE' | 'UNAVAILABLE';
  description?: string;
  imageUrl?: string | null;
  isVegan: boolean;
  isBestSeller: boolean;
  mealCategoryId: string | null;
  price: number;
  discount?: number | null;
  discountType?: 'PERCENTAGE' | 'FIXED' | null;
  preparationTime: number | null;
};

export type MealQueryParams = {
  page?: number | undefined;
  pageSize?: number | undefined;
  name?: string | undefined;
  status?: 'AVAILABLE' | 'UNAVAILABLE' | undefined;
  isVegan?: boolean | undefined;
  isBestSeller?: boolean | undefined;
};
