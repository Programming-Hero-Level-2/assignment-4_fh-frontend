'use server';

import { revalidatePath } from 'next/cache';
import type { Restaurant } from '@/types';
import { getAccessToken } from '@/services/auth';
import { getCuisines } from '@/services/cuisine';
import { getAuthHeaders } from '@/utils/header';
import { buildUrlWithQuery } from '@/utils/url';

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? '';
const RESTAURANTS_PATH = '/admin/restaurants';

export type AdminRestaurant = Restaurant & {
  priceRange: 'budget' | 'mid' | 'premium';
  categories?: string[];
  featured?: boolean;
};

export type RestaurantFormInput = {
  name: string;
  address: string;
  cuisine: string[];
  deliveryTime: string;
  deliveryFee: string;
  minOrder: string;
  priceRange: string;
};

type RestaurantActionResult = {
  success: boolean;
  code: number;
  message: string;
};

type GetAdminRestaurantsResult = RestaurantActionResult & {
  restaurants: AdminRestaurant[];
};

type ApiProvider = {
  id?: string;
  name?: string;
  slug?: string;
  logo?: string | null;
  cover?: string | null;
  isOpen?: boolean;
  isFeatured?: boolean;
  deliveryTime?: number | string;
  deliveryFee?: number | string;
  minimumOrder?: number | string;
  cuisines?: Array<string | { id?: string; name?: string } | null>;
  address?: string;
};

const emptyResult = (
  message: string,
  code = 500,
): RestaurantActionResult => ({ success: false, code, message });

const readErrorMessage = (message: unknown, fallback: string): string => {
  if (typeof message !== 'string' || !message.trim()) return fallback;
  const trimmed = message.trim();
  if (!trimmed.startsWith('[')) return trimmed;

  try {
    const issues = JSON.parse(trimmed) as Array<{ message?: string }>;
    const messages = issues
      .map((issue) => issue.message)
      .filter((value): value is string => Boolean(value));
    return messages.length > 0 ? messages.join('; ') : fallback;
  } catch {
    return trimmed;
  }
};

const normalizeAdminRestaurant = (provider: ApiProvider): AdminRestaurant => ({
  id: provider.id ?? '',
  name: provider.name ?? '',
  slug: provider.slug,
  image: provider.logo ?? provider.cover ?? '',
  banner: provider.cover ?? undefined,
  cuisine: (provider.cuisines ?? [])
    .map((cuisine) =>
      typeof cuisine === 'string' ? cuisine : (cuisine?.name ?? ''),
    )
    .filter(Boolean),
  rating: 0,
  reviewCount: 0,
  deliveryTime:
    provider.deliveryTime !== undefined
      ? `${provider.deliveryTime} min`
      : '30 min',
  deliveryFee: Number(provider.deliveryFee ?? 0),
  minOrder: Number(provider.minimumOrder ?? 0),
  isVeg: false,
  isOpen: provider.isOpen ?? true,
  address: provider.address ?? '',
  tags: [],
  priceRange: 'mid',
  categories: [],
  featured: provider.isFeatured ?? false,
});

// The list endpoint omits `address`; the edit form needs it (and the API requires >= 5 chars).
const fetchRestaurantDetails = async (
  id: string,
): Promise<ApiProvider | null> => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/restaurants/${encodeURIComponent(id)}`,
      {
        cache: 'no-store',
        credentials: 'include',
        headers: getAuthHeaders(await getAccessToken()),
      },
    );
    if (!response.ok) return null;

    const payload = await response.json().catch(() => null);
    return (payload?.data ?? null) as ApiProvider | null;
  } catch {
    return null;
  }
};

const toMinutes = (value: string) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 30;
};

const toNumber = (value: string) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const toCuisineIds = async (names: string[]): Promise<string[] | undefined> => {
  if (names.length === 0) return undefined;

  try {
    const response = await getCuisines({
      page: 1,
      pageSize: 100,
      status: 'ACTIVE',
    });
    const wanted = new Set(names.map((name) => name.trim().toLowerCase()));
    const ids = response.cuisines
      .filter((cuisine) => wanted.has(cuisine.name.trim().toLowerCase()))
      .map((cuisine) => cuisine.id);

    return ids.length > 0 ? ids : undefined;
  } catch {
    return undefined;
  }
};

const toRestaurantPayload = async (data: RestaurantFormInput) => {
  const cuisineIds = await toCuisineIds(data.cuisine);
  return {
    name: data.name.trim(),
    address: data.address.trim(),
    openingHours: '09:00',
    closingHours: '23:00',
    deliveryFee: toNumber(data.deliveryFee),
    deliveryTime: toMinutes(data.deliveryTime),
    minimumOrderAmount: toNumber(data.minOrder),
    ...(cuisineIds ? { cuisineIds } : {}),
  };
};

const sendRestaurantRequest = async (
  url: string,
  init: RequestInit,
): Promise<RestaurantActionResult> => {
  try {
    const response = await fetch(url, {
      ...init,
      cache: 'no-store',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
    });
    const payload = await response.json().catch(() => null);

    if (!response.ok || payload?.success === false) {
      return emptyResult(
        readErrorMessage(payload?.message, 'Restaurant request failed'),
        response.status,
      );
    }

    return {
      success: true,
      code: payload?.code ?? response.status,
      message: payload?.message ?? 'Restaurant saved',
    };
  } catch {
    return emptyResult('Restaurant request failed');
  }
};

export const getAdminRestaurants =
  async (): Promise<GetAdminRestaurantsResult> => {
    try {
      const url = buildUrlWithQuery(`${API_BASE_URL}/restaurants`, {
        page: 1,
        pageSize: 100,
      });
      const response = await fetch(url, {
        cache: 'no-store',
        credentials: 'include',
        headers: getAuthHeaders(await getAccessToken()),
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok || payload?.success === false) {
        return {
          ...emptyResult(
            readErrorMessage(payload?.message, 'Failed to load restaurants'),
            response.status,
          ),
          restaurants: [],
        };
      }

      const providers: ApiProvider[] = Array.isArray(payload?.data?.providers)
        ? payload.data.providers
        : [];
      const detailed = await Promise.all(
        providers.map(async (provider) => {
          if (!provider.id) return provider;
          const details = await fetchRestaurantDetails(provider.id);
          return details ? { ...provider, ...details } : provider;
        }),
      );

      return {
        success: true,
        code: payload?.code ?? response.status,
        message: payload?.message ?? '',
        restaurants: detailed.map(normalizeAdminRestaurant),
      };
    } catch {
      return { ...emptyResult('Failed to load restaurants'), restaurants: [] };
    }
  };

export const createRestaurant = async (
  data: RestaurantFormInput,
): Promise<RestaurantActionResult> => {
  const payload = await toRestaurantPayload(data);
  const result = await sendRestaurantRequest(
    `${API_BASE_URL}/restaurants/provider`,
    { method: 'POST', body: JSON.stringify(payload) },
  );

  if (result.success) revalidatePath(RESTAURANTS_PATH);
  return result;
};

export const updateRestaurant = async (
  id: string,
  data: RestaurantFormInput,
): Promise<RestaurantActionResult> => {
  const payload = await toRestaurantPayload(data);
  const result = await sendRestaurantRequest(
    `${API_BASE_URL}/restaurants/provider/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify(payload) },
  );

  if (result.success) revalidatePath(RESTAURANTS_PATH);
  return result;
};

export const deleteRestaurant = async (
  id: string,
): Promise<RestaurantActionResult> => {
  const result = await sendRestaurantRequest(
    `${API_BASE_URL}/restaurants/admin/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );

  if (result.success) revalidatePath(RESTAURANTS_PATH);
  return result;
};
