'use server';

import { getAuthHeaders } from '@/utils/header';
import { buildUrlWithQuery } from '@/utils/url';
import type {
  CheckoutPayload,
  OrderDetails,
  OrderDetailsResponse,
  OrderListResponse,
  ProviderOrderStatusPayload,
} from '@/types/order';
import { getAccessToken } from '../auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? '';
const DEFAULT_ORDER_PAGE_SIZE = 10;

// The service returns the parsed JSON envelope directly — callers handle the shape.

type GetMyOrdersParams = {
  page?: number;
  pageSize?: number;
};

export const getMyOrders = async (
  params: GetMyOrdersParams = {},
): Promise<OrderListResponse> => {
  const url = buildUrlWithQuery(`${API_BASE_URL}/orders`, {
    page: params.page ?? 1,
    pageSize: params.pageSize ?? DEFAULT_ORDER_PAGE_SIZE,
  });

  try {
    const response = await fetch(url, {
      cache: 'no-store',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        code: response.status,
        success: false,
        message: 'Failed to load orders',
        data: [],
      };
    }

    return {
      data: payload?.data?.orders ?? payload?.data ?? [],
      pagination: payload?.data?.pagination ?? payload?.pagination ?? undefined,
      code: payload?.code ?? response.status,
      success: payload?.success ?? true,
      message: payload?.message ?? '',
    };
  } catch (err) {
    console.error('getMyOrders error:', err);
    return {
      code: 500,
      success: false,
      message: 'Failed to load orders',
      data: [],
    };
  }
};

// buildErrorDetailsResponse removed — errors will return the parsed envelope or an inline fallback.

export const getOrderDetails = async (
  orderId: string,
): Promise<OrderDetailsResponse> => {
  const url = `${API_BASE_URL}/orders/${orderId}`;
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
    });

    // Return parsed JSON envelope directly (success or error payload)
    return (await response.json().catch(() => null)) as OrderDetailsResponse;
  } catch (err) {
    console.error('getOrderDetails error:', err);
    return {
      code: 500,
      success: false,
      message: 'Failed to load order details',
      data: {
        id: orderId,
        restaurantId: '',
        restaurantName: '',
        total: 0,
        status: 'placed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        items: [],
        userId: '',
        deliveryFee: 0,
        paymentMethod: 'cod',
        address: '',
        specialInstructions: null,
        estimatedDelivery: null,
      } as OrderDetails,
    } as OrderDetailsResponse;
  }
};

export const checkoutOrder = async (
  payload: CheckoutPayload,
): Promise<unknown> => {
  const url = `${API_BASE_URL}/orders`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const message = `Failed to checkout order`;
      return { code: response.status, success: false, message };
    }

    return (await response.json().catch(() => null)) ?? null;
  } catch (err) {
    console.error('checkoutOrder error:', err);
    throw err;
  }
};

type GetProviderOrdersParams = {
  page?: number;
  pageSize?: number;
  status?: ProviderOrderStatusPayload;
};

export const getProviderOrders = async (
  params: GetProviderOrdersParams = {},
): Promise<OrderListResponse> => {
  // The endpoint accepts `page`, `pageSize` and `status` (uppercase enum) and
  // ignores any other param — there is no server-side text search.
  const url = buildUrlWithQuery(`${API_BASE_URL}/provider/orders`, {
    page: params.page ?? 1,
    pageSize: params.pageSize ?? DEFAULT_ORDER_PAGE_SIZE,
    status: params.status,
  });
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        code: response.status,
        success: false,
        message: 'Failed to load provider orders',
        data: [],
      };
    }

    return {
      data: payload?.data?.orders ?? payload?.data ?? [],
      pagination: payload?.data?.pagination ?? payload?.pagination ?? undefined,
      code: payload?.code ?? response.status,
      success: payload?.success ?? true,
      message: payload?.message ?? '',
    };
  } catch (err) {
    console.error('getProviderOrders error:', err);
    return {
      code: 500,
      success: false,
      message: 'Failed to load provider orders',
      data: [],
    };
  }
};

export type ProviderOrderStatusResult = {
  code: number;
  success: boolean;
  message: string;
};

/**
 * Advances/cancels a provider order. HTTP failures come back as
 * `success: false` with the API status/message — this is a server action, and a
 * thrown custom error would lose its type across the client boundary. Network
 * failures still throw.
 */
export const updateProviderOrderStatus = async (
  orderId: string,
  status: ProviderOrderStatusPayload,
): Promise<ProviderOrderStatusResult> => {
  const url = `${API_BASE_URL}/${encodeURIComponent(orderId)}/status`;

  try {
    const response = await fetch(url, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(await getAccessToken()),
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);

      return {
        code: response.status,
        success: false,
        message: errorData?.message || 'Failed to update order status',
      };
    }

    return {
      code: response.status,
      success: true,
      message: 'Order status updated',
    };
  } catch (err) {
    console.error('updateProviderOrderStatus error:', err);
    throw err;
  }
};
