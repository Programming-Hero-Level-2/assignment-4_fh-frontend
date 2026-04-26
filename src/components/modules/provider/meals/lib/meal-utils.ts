import type { ProviderMeal } from '@/services/meal';
import type { CreateMealType } from '@/types/meal';
import type { MealFormValues, MealStats } from './types';

export function toMinutes(value: string): number | null {
  const parsed = Number.parseInt(value, 10);

  if (Number.isNaN(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

function buildMealPayloadBase(
  values: MealFormValues,
  providerId: string,
  categoryIdByName: Map<string, string>,
) {
  return {
    providerId,
    name: values.name,
    description: values.description,
    price: Number.parseFloat(values.price),
    isVegan: values.isVeg,
    isBestSeller: values.isBestSeller,
    mealCategoryId: categoryIdByName.get(values.category) ?? null,
    preparationTime: toMinutes(values.preparationTime),
    discount: values.discount ? Number.parseFloat(values.discount) : null,
    discountType:
      values.discount && values.discountType !== 'NONE'
        ? values.discountType
        : null,
  } satisfies Pick<
    CreateMealType,
    | 'providerId'
    | 'name'
    | 'description'
    | 'price'
    | 'isVegan'
    | 'isBestSeller'
    | 'mealCategoryId'
    | 'preparationTime'
    | 'discount'
    | 'discountType'
  >;
}

export function buildCreateMealPayload(
  values: MealFormValues,
  providerId: string,
  categoryIdByName: Map<string, string>,
): CreateMealType {
  return {
    ...buildMealPayloadBase(values, providerId, categoryIdByName),
    status: 'AVAILABLE',
  };
}

export function buildUpdateMealPayload(
  values: MealFormValues,
  providerId: string,
  categoryIdByName: Map<string, string>,
): Partial<CreateMealType> {
  return buildMealPayloadBase(values, providerId, categoryIdByName);
}

export function mapMealToFormValues(meal: ProviderMeal): MealFormValues {
  return {
    name: meal.name,
    description: meal.description,
    price: String(meal.price),
    category: meal.category,
    preparationTime: meal.preparationTime,
    discount:
      meal.discount !== null && meal.discount !== undefined
        ? String(meal.discount)
        : '',
    discountType: meal.discountType ?? 'NONE',
    isVeg: meal.isVeg,
    isBestSeller: meal.isBestSeller,
  };
}

export function getMealStats(meals: ProviderMeal[]): MealStats {
  return {
    totalItems: meals?.length,
    categories: new Set(meals?.map((meal) => meal.category)).size,
    vegItems: meals?.filter((meal) => meal.isVeg).length,
    bestSellers: meals?.filter((meal) => meal.isBestSeller).length,
  };
}

export function filterProviderMeals(meals: ProviderMeal[], search: string) {
  const query = search.trim().toLowerCase();

  if (!query) {
    return meals;
  }

  return meals.filter(
    (meal) =>
      meal.name.toLowerCase().includes(query) ||
      meal.category.toLowerCase().includes(query),
  );
}
