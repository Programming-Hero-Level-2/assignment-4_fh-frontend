import { UserRole } from '@/types';
import { Shield, Store, User as UserIcon } from 'lucide-react';

export type RoleMeta = {
  label: string;
  color: string;
  bg: string;
  icon: React.ElementType;
};

export const roleMeta: Record<string, RoleMeta> = {
  customer: {
    label: 'Customer',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    icon: UserIcon,
  },
  provider: {
    label: 'Provider',
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-100 dark:bg-amber-900/30',
    icon: Store,
  },
  admin: {
    label: 'Admin',
    color: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-100 dark:bg-violet-900/30',
    icon: Shield,
  },
};

export const ROLES = ['all', 'customer', 'provider', 'admin'] as const;
export type RoleFilter = (typeof ROLES)[number];

export const USER_ROLES: UserRole[] = ['customer', 'provider', 'admin'];

export const getRoleMeta = (role: string): RoleMeta =>
  roleMeta[role] ?? roleMeta.customer;
