'use server';

import { getAuthHeaders } from '@/utils/header';
import { buildUrlWithQuery } from '@/utils/url';
import type {
  CartItem,
  MenuItem,
  Order,
  OrderStatus,
  PaginationType,
} from '@/types';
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

// ─── Admin orders (view-only) ────────────────────────────────────────────────
// `GET /orders` as admin returns every order; no admin mutation is used.

type ApiOrderItem = {
  quantity?: number;
  menuItem?: Partial<MenuItem>;
  meal?: { name?: string; price?: number };
  name?: string;
  price?: number;
};

type ApiOrder = {
  id?: string;
  orderId?: string;
  orderNumber?: string;
  userId?: string;
  providerId?: string;
  restaurantId?: string;
  restaurantName?: string;
  provider?: { id?: string; name?: string };
  customerName?: string;
  user?: { id?: string; name?: string; email?: string };
  items?: ApiOrderItem[];
  status?: string;
  total?: number;
  totalAmount?: number | string;
  deliveryFee?: number;
  createdAt?: string;
  updatedAt?: string;
  deliveryAddress?: string;
  address?: string;
  paymentMethod?: string;
  estimatedDelivery?: string | null;
  note?: string | null;
  specialInstructions?: string | null;
};

const ORDER_STATUSES: OrderStatus[] = [
  'placed',
  'preparing',
  'ready',
  'delivered',
  'cancelled',
];

const normalizeOrderStatus = (status?: string): OrderStatus => {
  const value = (status ?? '').toLowerCase().replace(/_/g, ' ').trim();
  return (ORDER_STATUSES as string[]).includes(value)
    ? (value as OrderStatus)
    : 'placed';
};

const normalizeOrderItem = (item: ApiOrderItem): CartItem => {
  const menuItem = item.menuItem ?? {};
  return {
    menuItem: {
      id: menuItem.id ?? '',
      name: menuItem.name ?? item.meal?.name ?? item.name ?? '',
      description: menuItem.description ?? '',
      price: Number(menuItem.price ?? item.meal?.price ?? item.price ?? 0),
      image: menuItem.image ?? '',
      restaurantId: menuItem.restaurantId ?? '',
      category: menuItem.category ?? '',
      isVeg: menuItem.isVeg ?? false,
      isPopular: menuItem.isPopular ?? false,
      isBestSeller: menuItem.isBestSeller ?? false,
      preparationTime: menuItem.preparationTime ?? '',
    },
    quantity: Number(item.quantity ?? 0),
  };
};

const normalizeAdminOrder = (raw: ApiOrder): Order => ({
  id: raw.id ?? raw.orderId ?? '',
  orderNumber: raw.orderNumber,
  userId: raw.userId ?? raw.user?.id ?? '',
  customerName: raw.customerName ?? raw.user?.name ?? '',
  restaurantId: raw.restaurantId ?? raw.providerId ?? raw.provider?.id ?? '',
  restaurantName: raw.restaurantName ?? raw.provider?.name ?? '',
  items: Array.isArray(raw.items) ? raw.items.map(normalizeOrderItem) : [],
  status: normalizeOrderStatus(raw.status),
  total: Number(raw.total ?? raw.totalAmount ?? 0),
  deliveryFee: Number(
    raw.deliveryFee ??
      Math.max(
        0,
        Number(raw.total ?? raw.totalAmount ?? 0) -
          (Array.isArray(raw.items) ? raw.items : []).reduce(
            (sum, item) =>
              sum +
              Number(
                item.menuItem?.price ??
                  item.meal?.price ??
                  item.price ??
                  0,
              ) *
                Number(item.quantity ?? 0),
            0,
          ),
      ),
  ),
  createdAt: raw.createdAt ?? '',
  updatedAt: raw.updatedAt ?? '',
  address: raw.address ?? raw.deliveryAddress ?? '',
  paymentMethod: 'cod',
  estimatedDelivery: raw.estimatedDelivery ?? undefined,
  specialInstructions: raw.specialInstructions ?? raw.note ?? undefined,
});

export type GetAdminOrdersParams = {
  page?: number;
  pageSize?: number;
  status?: OrderStatus;
  search?: string;
};

export type AdminOrdersPage = {
  orders: Order[];
  pagination: PaginationType;
};

const emptyOrdersPagination = (page: number): PaginationType => ({
  totalItems: 0,
  totalPages: 1,
  currentPage: page,
  next: null,
  prev: null,
});

const ADMIN_ORDERS_MAX_PAGE_SIZE = 100;

type RawAdminOrdersPage = {
  orders: ApiOrder[];
  pagination?: PaginationType;
};

const fetchRawAdminOrders = async (
  page: number,
  pageSize: number,
  status?: OrderStatus,
): Promise<RawAdminOrdersPage | null> => {
  // `GET /admin/all` honours `status` but has no text-search param.
  const url = buildUrlWithQuery(`${API_BASE_URL}/admin/all`, {
    page,
    pageSize,
    status: status ? status.toUpperCase() : undefined,
  });

  try {
    const response = await fetch(url, {
      cache: 'no-store',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
    });

    if (!response.ok) return null;

    const payload = await response.json().catch(() => null);
    const data = payload?.data ?? {};
    const rawOrders = Array.isArray(data.orders)
      ? data.orders
      : Array.isArray(data)
        ? data
        : [];

    return { orders: rawOrders, pagination: data.pagination ?? undefined };
  } catch {
    return null;
  }
};

const matchesAdminSearch = (order: ApiOrder, query: string) =>
  [order.id, order.restaurantName, order.userId].some((value) =>
    (value ?? '').toLowerCase().includes(query),
  );

export const getAdminOrders = async (
  params: GetAdminOrdersParams = {},
): Promise<AdminOrdersPage> => {
  const page = params.page ?? 1;
  const pageSize = Math.min(
    params.pageSize ?? DEFAULT_ORDER_PAGE_SIZE,
    ADMIN_ORDERS_MAX_PAGE_SIZE,
  );
  const query = (params.search ?? '').trim().toLowerCase();

  if (!query) {
    const result = await fetchRawAdminOrders(page, pageSize, params.status);
    if (!result) return { orders: [], pagination: emptyOrdersPagination(page) };

    return {
      orders: result.orders.map(normalizeAdminOrder),
      pagination: result.pagination ?? emptyOrdersPagination(page),
    };
  }

  // No search endpoint: match inside the server action over the status-filtered set.
  const first = await fetchRawAdminOrders(
    1,
    ADMIN_ORDERS_MAX_PAGE_SIZE,
    params.status,
  );
  if (!first) return { orders: [], pagination: emptyOrdersPagination(page) };

  const totalPages = first.pagination?.totalPages ?? 1;
  const rawOrders = [...first.orders];

  // ponytail: 20-page (2000-order) ceiling; a broken pagination response cannot loop forever.
  for (let p = 2; p <= Math.min(totalPages, 20); p += 1) {
    const result = await fetchRawAdminOrders(
      p,
      ADMIN_ORDERS_MAX_PAGE_SIZE,
      params.status,
    );
    if (!result) break;
    rawOrders.push(...result.orders);
  }

  const matching = rawOrders.filter((order) => matchesAdminSearch(order, query));
  const totalItems = matching.length;
  const filteredTotalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(page, 1), filteredTotalPages);
  const start = (currentPage - 1) * pageSize;

  return {
    orders: matching.slice(start, start + pageSize).map(normalizeAdminOrder),
    pagination: {
      totalItems,
      totalPages: filteredTotalPages,
      currentPage,
      next: currentPage < filteredTotalPages ? currentPage + 1 : null,
      prev: currentPage > 1 ? currentPage - 1 : null,
    },
  };
};

// Single order (view-only): `GET /orders/:id`.
export const getAdminOrder = async (id: string): Promise<Order | null> => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/orders/${encodeURIComponent(id)}`,
      {
        cache: 'no-store',
        credentials: 'include',
        headers: getAuthHeaders(await getAccessToken()),
      },
    );

    const payload = await response.json().catch(() => null);

    if (!response.ok) return null;

    const data = payload?.data ?? payload;
    return data && typeof data === 'object'
      ? normalizeAdminOrder(data as ApiOrder)
      : null;
  } catch {
    return null;
  }
};
