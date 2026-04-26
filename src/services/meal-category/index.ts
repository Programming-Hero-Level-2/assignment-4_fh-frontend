import {
  CreateMealCategoryPayload,
  MealCategory,
  MealCategoryListResponse,
  MealCategoryQueryParams,
  MealCategoryStatus,
  UpdateMealCategoryPayload,
} from '@/types/meal-category';
import { buildUrlWithQuery } from '@/utils/url';
import { getAccessToken } from '../auth';
import { getAuthHeaders } from '@/utils/header';

const BASE_URL = `${process.env.NEXT_PUBLIC_BASE_URL}/meal-categories`;

export const getMealCategories = async ({
  page = 1,
  pageSize = 10,
  name = '',
  status,
}: Partial<MealCategoryQueryParams>): Promise<MealCategoryListResponse> => {
  try {
    const accessToken = await getAccessToken();

    const url = buildUrlWithQuery(BASE_URL, {
      page,
      pageSize,
      name,
      status,
    } as MealCategoryQueryParams);

    const response = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-cache',
      headers: getAuthHeaders(accessToken),
    });

    if (!response.ok) {
      console.log('Failed to fetch meal categories');
      return {
        code: response.status,
        success: false,
        mealCategories: [],
        pagination: {
          totalItems: 0,
          totalPages: 1,
          currentPage: page,
          next: null,
          prev: null,
        },
      };
    }
      
    

    const { code, success, data } = await response.json();

    return {
      code,
      success,
      mealCategories: data.mealCategories,
      pagination: data.pagination,
    };
  } catch (error) {
    console.error('Error fetching meal categories:', error);
    throw error;
  }
};

export const getMealCategoryById = async (
  mealCategoryId: string,
): Promise<MealCategory> => {
  try {
    const accessToken = await getAccessToken();
    const response = await fetch(
      `${BASE_URL}/${encodeURIComponent(mealCategoryId)}`,
      {
        method: 'GET',
        credentials: 'include',
        headers: getAuthHeaders(accessToken),
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'Failed to fetch meal category');
    }

    const result = await response.json();
    return result.data as MealCategory;
  } catch (error) {
    console.error('Error fetching meal category by ID:', error);
    throw error;
  }
};

export const createMealCategory = async (
  payload: CreateMealCategoryPayload,
): Promise<MealCategory> => {
  try {
    const accessToken = await getAccessToken();

    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: getAuthHeaders(accessToken),
      credentials: 'include',
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'Failed to create meal category');
    }

    const result = await response.json();
    return result.data as MealCategory;
  } catch (error) {
    console.error('Error creating meal category:', error);
    throw error;
  }
};

export const updateMealCategory = async (
  mealCategoryId: string,
  payload: UpdateMealCategoryPayload,
): Promise<MealCategory> => {
  try {
    const accessToken = await getAccessToken();
    const response = await fetch(
      `${BASE_URL}/${encodeURIComponent(mealCategoryId)}`,
      {
        method: 'PATCH',
        credentials: 'include',
        headers: getAuthHeaders(accessToken),
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'Failed to update meal category');
    }

    const result = await response.json();
    return result.data as MealCategory;
  } catch (error) {
    console.error('Error updating meal category:', error);
    throw error;
  }
};

export const updateMealCategoryStatus = async (
  mealCategoryId: string,
  status: MealCategoryStatus,
): Promise<MealCategory> => {
  try {
    const accessToken = await getAccessToken();
    const response = await fetch(
      `${BASE_URL}/${encodeURIComponent(mealCategoryId)}/status`,
      {
        method: 'PATCH',
        credentials: 'include',
        headers: getAuthHeaders(accessToken),
        body: JSON.stringify({ status }),
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(
        errorData?.message || 'Failed to update meal category status',
      );
    }

    const result = await response.json();
    return result.data as MealCategory;
  } catch (error) {
    console.error('Error updating meal category status:', error);
    throw error;
  }
};

export const deleteMealCategory = async (
  mealCategoryId: string,
): Promise<boolean> => {
  try {
    const accessToken = await getAccessToken();
    const response = await fetch(
      `${BASE_URL}/${encodeURIComponent(mealCategoryId)}`,
      {
        method: 'DELETE',
        headers: getAuthHeaders(accessToken),
        credentials: 'include',
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'Failed to delete meal category');
    }

    return true;
  } catch (error) {
    console.error('Error deleting meal category:', error);
    throw error;
  }
};
