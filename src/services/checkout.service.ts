'use server';

import { getAccessToken } from './auth';
import { getAuthHeaders } from '@/utils/header';
import type {
  CheckoutPayload,
  CheckoutResponse,
  OrderDetails,
} from '@/types/order';

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

type ApiEnvelope<T> = {
  code?: number;
  success?: boolean;
  message?: string;
  data?: T;
};

const routeNotFoundPattern = /route not found|not found|404/i;

const isRouteNotFound = (message?: string | null) =>
  !!message && routeNotFoundPattern.test(message);

const requestJson = async <T>(
  urls: string[],
  init?: RequestInit,
): Promise<{ response: Response; data: ApiEnvelope<T> | null }> => {
  let lastResponse: Response | null = null;
  let lastData: ApiEnvelope<T> | null = null;

  for (const url of urls) {
    const response = await fetch(url, init);
    const data = (await response
      .json()
      .catch(() => null)) as ApiEnvelope<T> | null;

    lastResponse = response;
    lastData = data;

    if (response.ok || !isRouteNotFound(data?.message ?? null)) {
      return { response, data };
    }
  }

  return {
    response: lastResponse ?? new Response(null, { status: 500 }),
    data: lastData,
  };
};

export const checkoutAction = async (
  payload: CheckoutPayload,
): Promise<CheckoutResponse> => {
  try {
    const { response, data } = await requestJson<CheckoutResponse['data']>(
      [
        `${API_BASE_URL}/checkout`,
        `${API_BASE_URL}/orders/checkout`,
        `${API_BASE_URL}/orders`,
      ],
      {
        method: 'POST',
        credentials: 'include',
        headers: getAuthHeaders(await getAccessToken()),
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      throw new Error(data?.message ?? 'Checkout failed');
    }

    const apiData = data?.data as
      | { order?: OrderDetails }
      | OrderDetails
      | null;
    const order =
      (apiData as { order?: OrderDetails } | null)?.order ??
      (apiData as OrderDetails | null);

    if (!order?.id) {
      throw new Error('Checkout succeeded but no order id was returned');
    }

    return {
      code: data?.code ?? response.status,
      success: data?.success ?? true,
      message: data?.message ?? 'Checkout successful',
      data: { order },
    };
  } catch (error) {
    console.error('Error completing checkout:', error);
    throw error instanceof Error ? error : new Error('Checkout failed');
  }
};
