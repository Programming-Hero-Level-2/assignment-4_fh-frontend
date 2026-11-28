'use client';

import { Button } from '@/components/ui/button';
import { DeleteModal } from '@/components/shared/DeleteModal';
import { getUsers } from '@/services/user';
import { User } from '@/types';
import { Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { UserFilters } from './UserFilters';
import { UserForm, UserFormModal } from './UserFormModal';
import { UserRoleSummary } from './UserRoleSummary';
import { UsersTable } from './UsersTable';
import { RoleFilter } from './role-meta';

export function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [statuses, setStatuses] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      try {
        const { users: apiUsers } = await getUsers({ page: 1, pageSize: 200 });
        if (cancelled) return;
        setUsers(apiUsers);
        setStatuses(
          Object.fromEntries(apiUsers.map((u) => [u.id, u.isActive])),
        );
      } catch {
        // Keep current state if the request fails.
      }
    };

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () =>
      users.filter((u) => {
        const q = search.toLowerCase();
        const matchSearch =
          u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
        const matchRole = roleFilter === 'all' || u.role === roleFilter;
        return matchSearch && matchRole;
      }),
    [search, roleFilter, users],
  );

  const counts = useMemo(
    () => ({
      all: users.length,
      customer: users.filter((u) => u.role === 'customer').length,
      provider: users.filter((u) => u.role === 'provider').length,
      admin: users.filter((u) => u.role === 'admin').length,
    }),
    [users],
  );

  async function handleCreate(data: UserForm) {
    await new Promise((r) => setTimeout(r, 700));
    const newUser: User = {
      id: 'u' + Date.now(),
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role as User['role'],
      isActive: true,
      createdAt: new Date().toISOString(),
      orderCount: 0,
    };
    setUsers((prev) => [newUser, ...prev]);
    setStatuses((s) => ({ ...s, [newUser.id]: true }));
    toast.success(`"${data.name}" added`);
    setCreateOpen(false);
  }

  async function handleEdit(data: UserForm) {
    await new Promise((r) => setTimeout(r, 700));
    setUsers((prev) =>
      prev.map((u) =>
        u.id === editTarget?.id
          ? {
              ...u,
              name: data.name,
              email: data.email,
              phone: data.phone,
              role: data.role as User['role'],
            }
          : u,
      ),
    );
    toast.success(`"${data.name}" updated`);
    setEditTarget(null);
  }

  function handleDelete() {
    setUsers((prev) => prev.filter((u) => u.id !== deleteTarget?.id));
    toast.success(`"${deleteTarget?.name}" deleted`);
    setDeleteTarget(null);
  }

  function toggleStatus(user: User) {
    const active = statuses[user.id];
    setStatuses((s) => ({ ...s, [user.id]: !s[user.id] }));
    toast.success(`${user.name} set to ${!active ? 'Active' : 'Inactive'}`);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {users.length} registered users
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
        onSearchChange={setSearch}
        roleFilter={roleFilter}
        onRoleFilterChange={setRoleFilter}
        counts={counts}
      />

      {/* Table */}
      <UsersTable
        users={filtered}
        statuses={statuses}
        onToggleStatus={toggleStatus}
        onEdit={setEditTarget}
        onDelete={setDeleteTarget}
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
