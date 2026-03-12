import { RegisterFormType } from '@/app/(auth)/auth/register/_components/RegisterForm';
import { ProviderSignupFormType } from '@/app/(auth)/auth/provider-signup/_components/ProviderSignupForm';
import { LoginResponse, RegisterResponse } from '@/types/auth';

const AUTH_API_BASE_URL = `${process.env.NEXT_PUBLIC_BASE_URL}/auth`;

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
    return user;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

export const registerProvider = async (data: ProviderSignupFormType) => {
  try {
    const response = await fetch(`${AUTH_API_BASE_URL}/register-provider`, {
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
