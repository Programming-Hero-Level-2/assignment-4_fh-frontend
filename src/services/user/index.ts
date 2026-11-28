'use server';

import type { PaginationType, User, UserRole } from '@/types';
import type { UserStatus } from '@/types/user';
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
  name?: string;
  role?: string;
  status?: string;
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
    pageSize: Math.min(params.pageSize ?? 10, 100),
    name: params.name?.trim() || undefined,
    role: params.role ? params.role.toUpperCase() : undefined,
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

// ─── Admin user CRUD ─────────────────────────────────────────────────────────
// NOTE: only `GET /users` + `POST /users` are confirmed. `PATCH`/`DELETE` paths
// and status toggles are conventional REST best-guesses — verify against the
// backend before wiring the UI. Failures return `{ success: false, … }`
// (thrown errors don't survive the server-action boundary).

export type UserMutationResult = {
  success: boolean;
  code?: number;
  message?: string;
  data?: User;
};

export type CreateUserPayload = {
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  password?: string;
};

export type UpdateUserPayload = Partial<{
  name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  status: UserStatus;
}>;

const userAction = async (
  path: string,
  init: RequestInit,
): Promise<UserMutationResult> => {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      cache: 'no-store',
      credentials: 'include',
      headers: getAuthHeaders(await getAccessToken()),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        success: false,
        code: response.status,
        message: payload?.message ?? 'Request failed',
      };
    }

    const data = payload?.data;
    return {
      success: payload?.success ?? true,
      code: payload?.code ?? response.status,
      message: payload?.message,
      data:
        data && typeof data === 'object' && 'id' in data
          ? toUser(data as ApiUser)
          : undefined,
    };
  } catch {
    return { success: false, message: 'Request failed' };
  }
};

export const createUser = async (
  payload: CreateUserPayload,
): Promise<UserMutationResult> =>
  userAction('/users', {
    method: 'POST',
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      // Backend `POST /users` schema:
      role: payload.role.toUpperCase(),
      status: 'ACTIVE',
      // Backend requires a password string; none is collected in UI.
      password: payload.password ?? '12345',
    }),
  });

export const updateUser = async (
  id: string,
  payload: UpdateUserPayload,
): Promise<UserMutationResult> => {
  const { role, ...rest } = payload;
  return userAction(`/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ ...rest, role: role?.toUpperCase() }),
  });
};

export const deleteUser = async (id: string): Promise<UserMutationResult> =>
  userAction(`/users/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const setUserStatus = async (
  id: string,
  status: UserStatus,
): Promise<UserMutationResult> =>
  userAction(`/users/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
