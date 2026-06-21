'use server';

import { getAccessToken } from './auth';
import { getAuthHeaders } from '@/utils/header';
import type {
  Address,
  AddressListResponse,
  AddressResponse,
  CreateAddressPayload,
} from '@/types/address';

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

const normalizeAddress = (
  address: Partial<Address> & { address?: string },
): Address => ({
  id: address.id ?? crypto.randomUUID(),
  fullName: address.fullName ?? '',
  phone: address.phone ?? '',
  addressLine: address.addressLine ?? address.address ?? '',
  city: address.city ?? '',
  area: address.area ?? '',
  note: address.note ?? null,
  isDefault: address.isDefault ?? false,
});

const normalizeAddressList = (data: unknown): Address[] => {
  if (Array.isArray(data)) {
    return data.map((item) => normalizeAddress(item as Address));
  }

  const payload = data as
    | { addresses?: Address[]; items?: Address[]; data?: Address[] }
    | undefined;

  return (payload?.addresses ?? payload?.items ?? payload?.data ?? []).map(
    (item) => normalizeAddress(item),
  );
};

export const getMyAddressesAction = async (): Promise<AddressListResponse> => {
  try {
    const { response, data } = await requestJson<unknown>(
      [
        `${API_BASE_URL}/addresses/me`,
        `${API_BASE_URL}/users/me/addresses`,
        `${API_BASE_URL}/me/addresses`,
      ],
      {
        cache: 'no-store',
        credentials: 'include',
        headers: getAuthHeaders(await getAccessToken()),
      },
    );

    if (!response.ok) {
      return {
        code: response.status,
        success: false,
        message: data?.message ?? 'Failed to load addresses',
        data: [],
      };
    }

    return {
      code: data?.code ?? response.status,
      success: data?.success ?? true,
      message: data?.message ?? 'Addresses loaded successfully',
      data: normalizeAddressList(data?.data ?? data),
    };
  } catch (error) {
    console.error('Error fetching addresses:', error);
    return {
      code: 500,
      success: false,
      message: 'Failed to load addresses',
      data: [],
    };
  }
};

export const createAddress = async (
  payload: CreateAddressPayload,
): Promise<AddressResponse> => {
  try {
    const { response, data } = await requestJson<Address>(
      [
        `${API_BASE_URL}/addresses`,
        `${API_BASE_URL}/users/addresses`,
        `${API_BASE_URL}/me/addresses`,
      ],
      {
        method: 'POST',
        headers: getAuthHeaders(await getAccessToken()),
        credentials: 'include',
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      return {
        code: response.status,
        success: false,
        message: data?.message ?? 'Failed to save address',
        data: normalizeAddress(payload as Address),
      };
    }

    const savedAddress = normalizeAddress((data?.data ?? payload) as Address);

    return {
      code: data?.code ?? response.status,
      success: data?.success ?? true,
      message: data?.message ?? 'Address saved successfully',
      data: savedAddress,
    };
  } catch (error) {
    console.error('Error creating address:', error);
    return {
      code: 500,
      success: false,
      message: 'Failed to save address',
      data: normalizeAddress(payload as Address),
    };
  }
};
