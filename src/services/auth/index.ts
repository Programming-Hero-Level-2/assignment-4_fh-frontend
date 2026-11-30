'use server';
import { RegisterFormType } from '@/app/(auth)/auth/register/_components/RegisterForm';
import { ProviderSignupFormType } from '@/app/(auth)/auth/provider-signup/_components/ProviderSignupForm';
import { LoginResponse, RegisterResponse } from '@/types/auth';
import { cookies } from 'next/headers';
import { jwtDecode } from 'jwt-decode';

const AUTH_API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_URL}/auth`;
const AUTH_TOKEN_COOKIE_KEY = 'access_token';

export type CurrentUserPayload = {
  userId: string;
  role: string;
  email?: string;
  exp?: number;
};

export const registerUser = async (data: Omit<RegisterFormType, 'terms'>) => {
  try {
    const response = await fetch(`${AUTH_API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Registration failed');
    }

    const user: RegisterResponse = await response.json();
    return user;
  } catch (error) {
    console.error('Error registering user:', error);
    throw error;
  }
};

export const loginUser = async (data: { email: string; password: string }) => {
  try {
    const response = await fetch(`${AUTH_API_BASE_URL}/login`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Login failed');
    }

    const user: LoginResponse = await response.json();

    if (user.success) {
      await setAccessToken(user.data.accessToken);
    }

    return user;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

export const registerProvider = async (data: ProviderSignupFormType) => {
  try {
    const response = await fetch(`${AUTH_API_BASE_URL}/provider-signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        password: data.password,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Provider registration failed');
    }

    const user: RegisterResponse = await response.json();
    return user;
  } catch (error) {
    console.error('Error registering provider:', error);
    throw error;
  }
};

export async function getCurrentUser(): Promise<CurrentUserPayload | null> {
  const token = await getAccessToken();
  if (!token) return null;

  try {
    const user = jwtDecode<CurrentUserPayload>(token);

    if (user.exp !== undefined && user.exp * 1000 <= Date.now()) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

export const setAccessToken = async (token: string) => {
  const storeCookie = await cookies();
  storeCookie.set(AUTH_TOKEN_COOKIE_KEY, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
};

export async function getAccessToken(): Promise<string | null> {
  const storeCookie = await cookies();
  return storeCookie.get(AUTH_TOKEN_COOKIE_KEY)?.value ?? null;
}

export const logout = async () => {
  const storeCookie = await cookies();
  storeCookie.delete(AUTH_TOKEN_COOKIE_KEY);
};
