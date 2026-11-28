'use client';

import { Button } from '@/components/ui/button';
import { DeleteModal } from '@/components/shared/DeleteModal';
import {
  createUser,
  deleteUser,
  getUsers,
  setUserStatus,
  updateUser,
  type UpdateUserPayload,
} from '@/services/user';
import { Pagination } from '@/components/customer/Pagination';
import { User, PaginationType } from '@/types';
import { Plus } from 'lucide-react';
import {
  usePathname,
  useRouter,
  useSearchParams,
} from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { usePagination } from '@/hooks/use-pagination';
import { UserFilters } from './UserFilters';
import { UserForm, UserFormModal } from './UserFormModal';
import { UserRoleSummary } from './UserRoleSummary';
import { UsersTable } from './UsersTable';
import { UsersTableSkeleton } from './UsersTableSkeleton';
import { RoleFilter } from './role-meta';

const PAGE_SIZE = 8;

const emptyPagination: PaginationType = {
  totalItems: 0,
  totalPages: 1,
  currentPage: 1,
  next: null,
  prev: null,
};

export function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationType>(emptyPagination);
  const [statuses, setStatuses] = useState<Record<string, boolean>>({});
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const search = searchParams.get('search') ?? '';
  const roleParam = searchParams.get('role') ?? 'all';
  const roleFilter: RoleFilter =
    roleParam === 'customer' ||
    roleParam === 'provider' ||
    roleParam === 'admin'
      ? roleParam
      : 'all';

  const { currentPage, totalPages, isPageChanging, handlePageChange } =
    usePagination(pagination, { scrollOnPageChange: false });

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const { users: apiUsers, pagination: p } = await getUsers({
        page: currentPage,
        pageSize: PAGE_SIZE,
        name: search.trim() || undefined,
        role: roleFilter === 'all' ? undefined : roleFilter,
      });
      setUsers(apiUsers);
      setPagination(p ?? emptyPagination);
      setStatuses(Object.fromEntries(apiUsers.map((u) => [u.id, u.isActive])));
    } catch {
      // Keep current state if the request fails.
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, search, roleFilter]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      if (!cancelled) await loadUsers();
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [loadUsers]);

  const counts = useMemo(
    () => ({
      all: pagination.totalItems,
      customer: users.filter((u) => u.role === 'customer').length,
      provider: users.filter((u) => u.role === 'provider').length,
      admin: users.filter((u) => u.role === 'admin').length,
    }),
    [users, pagination.totalItems],
  );

  const updateQuery = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    const queryString = params.toString();
    startTransition(() => {
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    });
  };

  const handleSearchChange = (value: string) => {
    updateQuery({ search: value || null, page: null });
  };

  const handleRoleFilterChange = (value: RoleFilter) => {
    updateQuery({ role: value === 'all' ? null : value, page: null });
  };

  async function handleCreate(data: UserForm) {
    const result = await createUser({
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role as User['role'],
    });
    if (!result.success) {
      toast.error(result.message ?? `Failed to add "${data.name}"`);
      return;
    }
    toast.success(`"${data.name}" added`);
    setCreateOpen(false);
    await loadUsers();
  }

  async function handleEdit(data: UserForm) {
    const id = editTarget?.id;
    if (!id) return;
    const result = await updateUser(id, {
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role as User['role'],
      status: data.status as UpdateUserPayload['status'],
    });
    if (!result.success) {
      toast.error(result.message ?? `Failed to update "${data.name}"`);
      return;
    }
    toast.success(`"${data.name}" updated`);
    setEditTarget(null);
    await loadUsers();
  }

  async function handleDelete() {
    const target = deleteTarget;
    if (!target) return;
    const result = await deleteUser(target.id);
    if (!result.success) {
      toast.error(result.message ?? `Failed to delete "${target.name}"`);
      return;
    }
    toast.success(`"${target.name}" deleted`);
    setDeleteTarget(null);
    await loadUsers();
  }

  async function toggleStatus(user: User) {
    const active = statuses[user.id];
    const result = await setUserStatus(user.id, active ? 'INACTIVE' : 'ACTIVE');
    if (!result.success) {
      toast.error(result.message ?? `Failed to update "${user.name}"`);
      return;
    }
    setStatuses((s) => ({ ...s, [user.id]: !active }));
    toast.success(`${user.name} set to ${!active ? 'Active' : 'Inactive'}`);
    await loadUsers();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {pagination.totalItems} registered users
          </p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          className="bg-primary hover:bg-primary/90 text-white gap-2 rounded-xl"
        >
          <Plus className="h-4 w-4" /> Add User
        </Button>
      </div>

      {/* Summary chips */}
      <UserRoleSummary counts={counts} />

      {/* Filters */}
      <UserFilters
        search={search}
        onSearchChange={handleSearchChange}
        roleFilter={roleFilter}
        onRoleFilterChange={handleRoleFilterChange}
        counts={counts}
      />

      {/* Table */}
      {isLoading ? (
        <UsersTableSkeleton />
      ) : (
        <UsersTable
          users={users}
          statuses={statuses}
          onToggleStatus={toggleStatus}
          onEdit={setEditTarget}
          onDelete={setDeleteTarget}
        />
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        disabled={isPageChanging}
        className="mt-2"
      />

      {/* Modals */}
      <UserFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />
      {editTarget && (
        <UserFormModal
          open={!!editTarget}
          onClose={() => setEditTarget(null)}
          onSubmit={handleEdit}
          defaultValues={{
            name: editTarget.name,
            email: editTarget.email,
            phone: editTarget.phone,
            role: editTarget.role,
            status:
              statuses[editTarget.id] === false ? 'INACTIVE' : 'ACTIVE',
          }}
          mode="edit"
        />
      )}
      <DeleteModal
        open={!!deleteTarget}
        itemName={deleteTarget?.name}
        itemType="User"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}

AdminUsers.displayName = 'AdminUsers';
