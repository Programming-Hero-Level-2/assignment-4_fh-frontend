'use server';

import type { PaginationType, User, UserRole } from '@/types';
import { getAuthHeaders } from '@/utils/header';
import { buildUrlWithQuery } from '@/utils/url';
import { getAccessToken } from '../auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? '';

// Shape returned by the backend `GET /users` (admin).
type ApiUser = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role?: string;
  status?: string;
  createdAt?: string;
  orderCount?: number;
};

export type GetUsersParams = {
  page?: number;
  pageSize?: number;
};

export type UsersPage = {
  users: User[];
  pagination: PaginationType;
};

const emptyPagination = (page: number): PaginationType => ({
  totalItems: 0,
  totalPages: 1,
  currentPage: page,
  next: null,
  prev: null,
});

const toUserRole = (role?: string): UserRole => {
  const value = (role ?? '').toLowerCase();
  return value === 'admin' || value === 'provider' ? value : 'customer';
};

const toUser = (user: ApiUser): User => ({
  id: user.id,
  name: user.name ?? '',
  email: user.email ?? '',
  phone: user.phone ?? '',
  role: toUserRole(user.role),
  isActive: (user.status ?? 'ACTIVE').toUpperCase() === 'ACTIVE',
  createdAt: user.createdAt ?? '',
  orderCount: user.orderCount ?? 0,
});

export const getUsers = async (
  params: GetUsersParams = {},
): Promise<UsersPage> => {
  const page = params.page ?? 1;

  const url = buildUrlWithQuery(`${API_BASE_URL}/users`, {
    page,
    pageSize: params.pageSize ?? 10,
  });

  try {
    const response = await fetch(url, {
      cache: 'no-store',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return { users: [], pagination: emptyPagination(page) };
    }

    const data = payload?.data ?? {};
    const rawUsers = Array.isArray(data.user)
      ? data.user
      : Array.isArray(data.users)
        ? data.users
        : [];

    return {
      users: rawUsers.map((user: ApiUser) => toUser(user)),
      pagination: data.pagination ?? emptyPagination(page),
    };
  } catch {
    return { users: [], pagination: emptyPagination(page) };
  }
};
