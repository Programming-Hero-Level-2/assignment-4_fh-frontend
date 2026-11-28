'use client';

import { User } from '@/types';
import { UserRow } from './UserRow';

export function UsersTable({
  users,
  statuses,
  onToggleStatus,
  onEdit,
  onDelete,
}: {
  users: User[];
  statuses: Record<string, boolean>;
  onToggleStatus: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}) {
  return (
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
            {users.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                active={statuses[user.id]}
                onToggleStatus={() => onToggleStatus(user)}
                onEdit={() => onEdit(user)}
                onDelete={() => onDelete(user)}
              />
            ))}
          </tbody>
        </table>
      </div>
      {users.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-12">
          No users found.
        </p>
      )}
    </div>
  );
}

UsersTable.displayName = 'UsersTable';
