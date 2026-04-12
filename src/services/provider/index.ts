import { Meal } from '@/types';
import {
  CreateProviderPayload,
  RestaurantListResponse,
} from '@/types/provider';
import { buildUrlWithQuery } from '@/utils/url';
import { getAccessToken } from '../auth';
import { getAuthHeaders } from '@/utils/header';

export type ProviderCuisine =
  | string
  | {
      id: string;
      name?: string;
    };

export type ProviderProfile = {
  id: string;
  name?: string;
  businessEmail?: string | null;
  phone?: string | null;
  bio?: string | null;
  address?: string;
  logo?: string | null;
  cover?: string | null;
  openingHours?: string;
  closingHours?: string;
  isOpen?: boolean;
  deliveryFee?: number;
  deliveryTime?: number;
  minimumOrderAmount?: number;
  minimumOrder?: number;
  cuisineIds?: string[];
  cuisines?: ProviderCuisine[];
  tags?: string[];
  createdAt?: string;
};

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
    console.log('Fetched restaurant details:', data);
    return data.restaurant;
  } catch (error) {
    console.error('Error fetching restaurant details:', error);
    throw error;
  }
};

export const getProvider = async (): Promise<ProviderProfile | null> => {
  try {
    const accessToken = await getAccessToken();
    console.log('Access token in getProvider:', accessToken);

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/restaurants/provider`,
      {
        method: 'GET',
        headers: getAuthHeaders(accessToken),
        credentials: 'include',
        cache: 'no-store',
      },
    );

    if (!response.ok) {
      if (response.status === 404) {
        console.log('No provider profile found for the user.');
        return null;
      } else {
        throw new Error('Failed to fetch provider profile');
      }
    }

    const rawData = (await response.json()) as unknown;
    console.log('Fetched provider data:', rawData);

    if (rawData && typeof rawData === 'object') {
      const payload = rawData as {
        provider?: ProviderProfile;
        data?: ProviderProfile;
      };

      return payload.provider ?? payload.data ?? (rawData as ProviderProfile);
    }

    return rawData as ProviderProfile;
  } catch (error) {
    console.error('Error fetching provider by user ID:', error);
    throw error;
  }
};

export const createProvider = async (payload: CreateProviderPayload) => {
  try {
    const accessToken = await getAccessToken();
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/restaurants/provider`,
      {
        method: 'POST',
        headers: getAuthHeaders(accessToken),
        credentials: 'include',
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'Failed to create provider');
    }

    const data = await response.json();
    return data?.provider ?? data?.data ?? data;
  } catch (error) {
    console.error('Error creating provider:', error);
    throw error;
  }
};

export const updateProvider = async (
  providerId: string,
  payload: Partial<CreateProviderPayload>,
) => {
  try {
    const accessToken = await getAccessToken();
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/restaurants/provider/${providerId}`,
      {
        method: 'PATCH',
        headers: getAuthHeaders(accessToken),
        credentials: 'include',
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || 'Failed to update provider');
    }

    const data = await response.json();
    return data?.provider ?? data?.data ?? data;
  } catch (error) {
    console.error('Error updating provider:', error);
    throw error;
  }
};

// export const getProviderByUserId = async (userId: string) => {
//   try {
//     const response = await fetch(
//       `${process.env.NEXT_PUBLIC_BASE_URL}/restaurants/provider/user/${encodeURIComponent(userId)}`,
//       {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         credentials: 'include',
//         cache: 'no-store',
//       },
//     );

//     if (!response.ok) {
//       throw new Error('Failed to fetch provider by user ID');
//     }

//     const data = await response.json();
//     return data?.provider ?? data?.data ?? data;
//   } catch (error) {
//     console.error('Error fetching provider by user ID:', error);
//     throw error;
//   }
// };

// get meals by restaurant id
const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type BackendMeal = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  imageUrl?: string | null;
  status: 'AVAILABLE' | 'UNAVAILABLE' | 'OUT_OF_STOCK' | 'ARCHIVED';
  providerId: string;
};

const mapMeal = (meal: BackendMeal): Meal => ({
  id: meal.id,
  name: meal.name,
  description: meal.description ?? '',
  price: meal.price,
  image: meal.imageUrl ?? '',
  category: 'General',
  isVeg: false,
  isAvailable: meal.status === 'AVAILABLE',
  preparationTime: '1m',
  orders: 0,
});
export async function getMealsByRestaurant(
  restaurantId: string,
): Promise<Meal[]> {
  const response = await fetch(
    `${API_BASE_URL}/public/meals?providerId=${encodeURIComponent(restaurantId)}&page=1&pageSize=100`,
    {
      cache: 'no-store',
      credentials: 'include',
    },
  );

  if (!response.ok) return [];

  // const data = (await response.json()) as ApiEnvelope<{ data: BackendMeal[] }>;
  const data = await response.json();
  return data.data.data.map(mapMeal);
}
