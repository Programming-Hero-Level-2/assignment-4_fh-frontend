import { Meal, MenuItem, PaginationType } from '@/types';
import { getAuthHeaders } from '@/utils/header';
import { getAccessToken } from '../auth';
import { CreateMealType, MealQueryParams } from '@/types/meal';
import { buildUrlWithQuery } from '@/utils/url';

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

export type MealStatus = 'AVAILABLE' | 'UNAVAILABLE';

type BackendMeal = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  preparationTime?: string | null;
  calories?: number | null;
  isBestSeller?: boolean;
  isVegan?: boolean;
  isPopular?: boolean;
  imageUrl?: string | null;
  mealCategoryId?: string | null;
  mealCategory?: {
    id?: string;
    name?: string;
  } | null;
  category?: string | null;
  discount?: number | null;
  discountType?: 'PERCENTAGE' | 'FIXED' | null;
  status: 'AVAILABLE' | 'UNAVAILABLE';
  providerId: string;
};

export type ProviderMeal = MenuItem & {
  isAvailable: boolean;
  mealCategoryId: string | null;
  discount?: number | null;
  discountType?: 'PERCENTAGE' | 'FIXED' | null;
};

const mapPublicMeal = (meal: BackendMeal): Meal => ({
  id: meal.id,
  name: meal.name,
  description: meal.description ?? '',
  price: meal.price,
  image: meal.imageUrl ?? '',
  category: meal.mealCategory?.name ?? meal.category ?? 'General',
  isVeg: meal.isVegan ?? false,
  isAvailable: meal.status === 'AVAILABLE',
  discount: meal.discount ?? null,
  discountType: meal.discountType ?? null,
  preparationTime: meal.preparationTime ?? 'N/A',
  orders: meal.isPopular ? 1 : 0,
});

const mapProviderMeal = (meal: BackendMeal): ProviderMeal => ({
  id: meal.id,
  restaurantId: meal.providerId,
  name: meal.name,
  description: meal.description ?? '',
  price: meal.price,
  image: meal.imageUrl ?? '',
  category: meal.mealCategory?.name ?? meal.category ?? 'General',
  isVeg: meal.isVegan ?? false,
  isPopular: meal.isPopular ?? false,
  isBestSeller: meal.isBestSeller ?? false,
  preparationTime: meal.preparationTime ?? 'N/A',
  calories: meal.calories ?? undefined,
  isAvailable: meal.status === 'AVAILABLE',
  mealCategoryId: meal.mealCategoryId ?? meal.mealCategory?.id ?? null,
  discount: meal.discount ?? null,
  discountType: meal.discountType ?? null,
});

type MealApiSingleEnvelope = {
  data: BackendMeal;
};

export type ProviderMealsResponse = {
  meals: ProviderMeal[];
  pagination: PaginationType;
};

const defaultPagination: PaginationType = {
  totalItems: 0,
  totalPages: 1,
  currentPage: 1,
  next: null,
  prev: null,
};

// PUBLIC: API call to fetch meals by restaurant (provider)
export async function getMealsByRestaurant(
  restaurantId: string,
): Promise<{ meals: Meal[]; pagination: PaginationType } | null> {
  const response = await fetch(
    `${API_BASE_URL}/restaurants/${encodeURIComponent(restaurantId)}/meals`,
    {
      cache: 'no-store',
      credentials: 'include',
    },
  );

  if (!response.ok) return null;

  // const data = (await response.json()) as ApiEnvelope<{ data: BackendMeal[] }>;
  const data = await response.json();
  return {
    meals: data?.data?.meals.map(mapPublicMeal),
    pagination: data?.data?.pagination ?? defaultPagination,
  };
}

export const getProviderMeals = async (
  params: MealQueryParams,
): Promise<ProviderMealsResponse | { code: number; success: boolean }> => {
  const url = buildUrlWithQuery(`${API_BASE_URL}/provider/meals`, params);
  const response = await fetch(url, {
    cache: 'no-store',
    credentials: 'include',
    headers: getAuthHeaders(await getAccessToken()),
  });

  if (!response.ok) {
    console.log('Failed to fetch provider meals');
    return {
      code: response.status,
      success: false,
    };
  }

  const data = await response.json();

  const meals = Array.isArray(data?.data?.meals)
    ? data.data.meals?.map(mapProviderMeal)
    : [];

  return {
    meals,
    pagination: data?.data?.pagination ?? defaultPagination,
  };
};

export const getMealById = async (
  mealId: string,
): Promise<ProviderMeal | null> => {
  const response = await fetch(`${API_BASE_URL}/provider/meals/${mealId}`, {
    cache: 'no-store',
    credentials: 'include',
    headers: getAuthHeaders(await getAccessToken()),
  });

  if (!response.ok) return null;

  const data = (await response.json()) as MealApiSingleEnvelope;
  return mapProviderMeal(data.data);
};

export const createMeal = async (mealData: CreateMealType) => {
  const response = await fetch(`${API_BASE_URL}/provider/meals`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(await getAccessToken()),
    },
    credentials: 'include',
    body: JSON.stringify(mealData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to create meal');
  }

  const data = (await response.json()) as MealApiSingleEnvelope;
  return mapProviderMeal(data.data);
};

export const updateMeal = async (
  mealId: string,
  mealData: Partial<CreateMealType>,
) => {
  const response = await fetch(`${API_BASE_URL}/provider/meals/${mealId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(await getAccessToken()),
    },
    credentials: 'include',
    body: JSON.stringify(mealData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to update meal');
  }

  const data = (await response.json()) as MealApiSingleEnvelope;
  return mapProviderMeal(data.data);
};

export const deleteMeal = async (mealId: string) => {
  const response = await fetch(`${API_BASE_URL}/provider/meals/${mealId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(await getAccessToken()),
    credentials: 'include',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to delete meal');
  }

  return {
    success: true,
    code: response.status,
    message: 'Meal deleted successfully',
  };
};

export const updateMealAvailability = async (
  mealId: string,
  status: MealStatus,
) => {
  const response = await fetch(
    `${API_BASE_URL}/provider/meals/${mealId}/status`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(await getAccessToken()),
      },
      credentials: 'include',
      body: JSON.stringify({ status }),
    },
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to update meal availability');
  }
  const data = (await response.json()) as MealApiSingleEnvelope;
  console.log('Updated meal availability:', data.data);
  return mapProviderMeal(data.data);
};
