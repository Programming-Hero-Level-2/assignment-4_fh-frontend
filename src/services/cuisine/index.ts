import { CuisineListResponse, CuisineStatus } from '@/types/cuisine';
import { buildUrlWithQuery } from '@/utils/url';

type CuisineQueryParams = {
  page: number;
  pageSize: number;
  name: string;
  status: CuisineStatus;
};

export const getCuisines = async ({
  page = 1,
  pageSize = 10,
  name = '',
  status,
}: Partial<CuisineQueryParams>): Promise<CuisineListResponse> => {
  try {
    const url = buildUrlWithQuery(
      `${process.env.NEXT_PUBLIC_BASE_URL}/cuisines`,
      {
        page,
        pageSize,
        name,
        status,
      } as CuisineQueryParams,
    );

    console.log('Constructed URL for fetching cuisines:', url);
    const response = await fetch(url);

    if (!response.ok) {
      // throw new Error('Failed to fetch cuisines');
      return {
        code: response.status,
        success: false,
        cuisines: [],
        pagination: {
          totalItems: 0,
          totalPages: 0,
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
      cuisines: data.cuisines,
      pagination: data.pagination,
    };
  } catch (error) {
    console.error('Error fetching cuisines:', error);
    throw error; // Rethrow the error to be handled by the caller
  }
};

// Admin
export const createCuisine = async (data: {
  name: string;
  description?: string;
  imageUrl?: string;
}) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/cuisines`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to create cuisine');
    }

    const result = await response.json();
    return result.data; // Assuming the created cuisine is returned in data
  } catch (error) {
    console.error('Error creating cuisine:', error);
    throw error; // Rethrow the error to be handled by the caller
  }
};

export const updateCuisine = async (
  cuisineId: string,
  data: {
    name?: string;
    description?: string;
    status?: CuisineStatus;
    imageUrl?: string;
  },
) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/cuisines/${encodeURIComponent(cuisineId)}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to update cuisine');
    }

    const result = await response.json();
    return result.data; // Assuming the updated cuisine is returned in data
  } catch (error) {
    console.error('Error updating cuisine:', error);
    throw error; // Rethrow the error to be handled by the caller
  }
};

export const updateCuisineStatus = async (
  cuisineId: string,
  status: CuisineStatus,
) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/cuisines/${encodeURIComponent(cuisineId)}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to update cuisine status');
    }

    const result = await response.json();
    return result.data; // Assuming the updated cuisine is returned in data
  } catch (error) {
    console.error('Error updating cuisine status:', error);
    throw error; // Rethrow the error to be handled by the caller
  }
};
export const deleteCuisine = async (cuisineId: string) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/cuisines/${encodeURIComponent(cuisineId)}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to delete cuisine');
    }

    return true; // Return true if deletion was successful
  } catch (error) {
    console.error('Error deleting cuisine:', error);
    throw error; // Rethrow the error to be handled by the caller
  }
};

export const getCuisineById = async (cuisineId: string) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/cuisines/${encodeURIComponent(cuisineId)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to fetch cuisine');
    }

    const result = await response.json();
    return result.data; // Assuming the cuisine details are returned in data
  } catch (error) {
    console.error('Error fetching cuisine by ID:', error);
    throw error; // Rethrow the error to be handled by the caller
  }
};
