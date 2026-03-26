import { RestaurantListResponse } from '@/types/provider';
import { buildUrlWithQuery } from '@/utils/url';

// public API calls related to providers (restaurants)
type RestaurantQueryParams = {
  filter: {
    name?: string;
    category?: string[];
    priceRange?: string;
    rating?: string;
    isVeg?: boolean;
    maxDeliveryTime?: number;
    isOpen?: boolean;
  };
  pagination: {
    page: number;
    pageSize: number;
  };
  sort: {
    sortBy: string;
    sortType: string;
  };
};
export const getRestaurants = async (
  params: Partial<RestaurantQueryParams>,
): Promise<RestaurantListResponse> => {
  const queryParams = {
    ...params.filter,
    ...params.pagination,
    ...params.sort,
  };
  console.log('Fetching restaurants with params:', queryParams);
  try {
    const url = buildUrlWithQuery(
      `${process.env.NEXT_PUBLIC_BASE_URL}/restaurants`,
      queryParams,
    );
    console.log('Constructed URL for fetching restaurants:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('Raw response from fetch:', response);
    if (!response.ok) {
      throw new Error('Failed to fetch restaurants');
    }
    const data = await response.json();
    console.log('Parsed restaurant data:', data);
    return data.data;
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    throw error;
  }
};

export const getFeaturedRestaurants = async (
  params: Partial<RestaurantQueryParams>,
): Promise<RestaurantListResponse> => {
  try {
    const url = buildUrlWithQuery(
      `${process.env.NEXT_PUBLIC_BASE_URL}/restaurants/featured`,
      params,
    );
    console.log('Constructed URL for fetching featured restaurants:', url);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log('Raw response from fetch (featured):', response);
    if (!response.ok) {
      throw new Error('Failed to fetch featured restaurants');
    }
    const data = await response.json();
    console.log('Parsed featured restaurant data:', data);
    return data.data;
  } catch (error) {
    console.error('Error fetching featured restaurants:', error);
    throw error;
  }
};
export const getRestaurantById = async (id: string) => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/restaurants/${id}`,
    );
    if (!response.ok) {
      throw new Error('Failed to fetch restaurant details');
    }
    const data = await response.json();
    return data.restaurant;
  } catch (error) {
    console.error('Error fetching restaurant details:', error);
    throw error;
  }
};
