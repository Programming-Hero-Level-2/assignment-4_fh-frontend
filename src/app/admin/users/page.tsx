'use client';

import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { getUsers } from '@/services/user';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { FormWrapper, TextInputField } from '@/components/shared/form';
import { DeleteModal } from '@/components/shared/DeleteModal';
import { LoadingButton } from '@/components/shared/LoadingButton';
import {
  Search,
  Shield,
  Store,
  User,
  Plus,
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import type { User as UserType } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

type UserForm = {
  name: string;
  email: string;
  phone: string;
  role: string;
};

const ROLES = ['all', 'customer', 'provider', 'admin'] as const;
type RoleFilter = (typeof ROLES)[number];

const roleMeta: Record<
  string,
  { label: string; color: string; bg: string; icon: React.ElementType }
> = {
  customer: {
    label: 'Customer',
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    icon: User,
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

// ─── User Form Modal ──────────────────────────────────────────────────────────

function UserFormModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: UserForm) => Promise<void>;
  defaultValues?: Partial<UserForm>;
  mode: 'create' | 'edit';
}) {
  const form = useForm<UserForm>({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      role: 'customer',
      ...defaultValues,
    },
  });
  const {
    control,
    formState: { isSubmitting },
    watch,
    setValue,
    reset,
  } = form;
  const selectedRole = watch('role');

  useEffect(() => {
    if (open)
      reset({
        name: '',
        email: '',
        phone: '',
        role: 'customer',
        ...defaultValues,
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Add User' : 'Edit User'}
          </DialogTitle>
        </DialogHeader>
        <FormWrapper
          form={form}
          onSubmit={onSubmit}
          id="user-form"
          className="space-y-4 py-2"
        >
          <TextInputField
            control={control}
            name="name"
            label="Full Name"
            inputClassName="h-10 rounded-xl"
            rules={{ required: 'Required' }}
          />
          <TextInputField
            control={control}
            name="email"
            label="Email"
            type="email"
            inputClassName="h-10 rounded-xl"
            rules={{ required: 'Required' }}
          />
          <TextInputField
            control={control}
            name="phone"
            label="Phone"
            inputClassName="h-10 rounded-xl"
            rules={{ required: 'Required' }}
          />
          <div className="space-y-1.5">
            <p className="text-sm font-medium">Role</p>
            <div className="flex gap-2">
              {(['customer', 'provider', 'admin'] as const).map((r) => {
                const meta = roleMeta[r];
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setValue('role', r)}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all',
                      selectedRole === r
                        ? `${meta.bg} ${meta.color} border-current`
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <meta.icon className="h-3.5 w-3.5" />
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
        </FormWrapper>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="user-form"
            loading={isSubmitting}
            loadingText={mode === 'create' ? 'Adding…' : 'Saving…'}
            className="bg-primary hover:bg-primary/90 text-white rounded-xl"
          >
            {mode === 'create' ? 'Add User' : 'Save Changes'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserType[]>([]);
  const [statuses, setStatuses] = useState<Record<string, boolean>>({});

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
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<UserType | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserType | null>(null);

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
    const newUser: UserType = {
      id: 'u' + Date.now(),
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role as UserType['role'],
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
              role: data.role as UserType['role'],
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
      <div className="flex flex-wrap gap-3">
        {(['all', 'customer', 'provider', 'admin'] as const).map((r) => {
          const meta = r !== 'all' ? roleMeta[r] : null;
          return (
            <div
              key={r}
              className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 shadow-sm"
            >
              {meta ? (
                <meta.icon className={`h-4 w-4 ${meta.color}`} />
              ) : (
                <Users className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-sm font-semibold text-foreground">
                {counts[r]}
              </span>
              <span className="text-xs text-muted-foreground capitalize">
                {r === 'all' ? 'Total' : meta?.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search users…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 rounded-xl"
          />
        </div>
        <div className="flex gap-1 rounded-xl border bg-muted/40 p-1">
          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={cn(
                'px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all',
                roleFilter === r
                  ? 'bg-primary text-white shadow'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {r} <span className="opacity-70">({counts[r]})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b bg-muted/40">
                <th className="text-left px-5 py-3 font-medium">User</th>
                <th className="text-left px-5 py-3 font-medium">Phone</th>
                <th className="text-left px-5 py-3 font-medium">Role</th>
                <th className="text-left px-5 py-3 font-medium">Orders</th>
                <th className="text-left px-5 py-3 font-medium">Joined</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
                <th className="text-left px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => {
                const meta = roleMeta[user.role];
                const Icon = meta.icon;
                const active = statuses[user.id];
                const initials = user.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <tr
                    key={user.id}
                    className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <div>
                          <p className="font-medium leading-tight">
                            {user.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground text-xs">
                      {user.phone}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
                          meta.bg,
                          meta.color,
                        )}
                      >
                        <Icon className="h-3 w-3" />
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {user.orderCount ?? 0}
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground text-xs">
                      {new Date(user.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => {
                          setStatuses((s) => ({
                            ...s,
                            [user.id]: !s[user.id],
                          }));
                          toast.success(
                            `${user.name} set to ${!active ? 'Active' : 'Inactive'}`,
                          );
                        }}
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium transition-all',
                          active
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            active ? 'bg-emerald-500' : 'bg-muted-foreground',
                          )}
                        />
                        {active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg"
                          onClick={() => setEditTarget(user)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg text-destructive/60 hover:text-destructive hover:bg-destructive/10"
                          onClick={() => setDeleteTarget(user)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-12">
            No users found.
          </p>
        )}
      </div>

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
