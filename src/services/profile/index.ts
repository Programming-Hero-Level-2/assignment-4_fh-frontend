'use server';

import { getAccessToken } from '../auth';
import { getAuthHeaders } from '@/utils/header';
import { profileCreateSchema, profileUpdateSchema } from '@/types/profile';
import type {
  ApiEnvelope,
  CreateProfilePayload,
  Profile,
  UpdateProfilePayload,
} from '@/types/profile';

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

const parseProfileResponse = async <T>(response: Response): Promise<T> => {
  const data = (await response
    .json()
    .catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok) {
    throw new Error(data?.message || 'Failed to load profile');
  }

  return (data?.data ?? (data as T)) as T;
};

export const getProfile = async (): Promise<Profile | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/profile`, {
      cache: 'no-store',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }

    const data = await response.json();

    return {
      id: data.data.id,
      name: data.data.name,
      email: data.data.email,
      avatar: data.data.avatar,
      phone: data.data.phone,
      address: data.data.address,
      createdAt: data.data.createdAt,
      orders: data.data.orders ?? 0,
      reviews: data.data.reviews ?? 0,
    };
  } catch (error) {
    console.error('Error fetching profile:', error);
    throw error;
  }
};

export const createProfile = async (
  payload: CreateProfilePayload,
): Promise<Profile> => {
  try {
    const parsedPayload = profileCreateSchema.parse(payload);

    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: 'POST',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
      body: JSON.stringify(parsedPayload),
    });

    return await parseProfileResponse<Profile>(response);
  } catch (error) {
    console.error('Error creating profile:', error);
    throw error;
  }
};

export const updateProfile = async (
  payload: UpdateProfilePayload,
): Promise<Profile> => {
  try {
    const parsedPayload = profileUpdateSchema.parse(payload);

    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: 'PATCH',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
      body: JSON.stringify(parsedPayload),
    });

    return await parseProfileResponse<Profile>(response);
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
};

export const updatePassword = async (
  currentPassword: string,
  newPassword: string,
) => {
  try {
    const response = await fetch(`${API_BASE_URL}/profile/password`, {
      method: 'PATCH',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
      body: JSON.stringify({
        currentPassword,
        newPassword,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to update password');
    }

    return await response.json();
  } catch (error) {
    console.error('Error updating password:', error);
    throw error;
  }
};
