/*
File: RbacUsersTable.tsx
Purpose: Displays admin-manageable users with role/status actions.
Key Features:
- Readable user management table with role and status controls
- Inline pending state for per-row role/status mutations
Dependencies:
- Parent: AdminRbacPage
- Children: @/components/ui/Button, RBAC types, @/types/auth
- External: React
*/

import { Button } from '@/components/ui/Button';
import type { AdminUser } from '@/features/rbac/types/rbac';
import type { UserRole } from '@/types/auth';

interface RbacUsersTableProps {
  users: AdminUser[];
  currentUserId: string;
  onRoleChange: (input: { userId: string; role: UserRole }) => Promise<unknown>;
  onStatusChange: (input: { userId: string; isActive: boolean }) => Promise<unknown>;
  isUpdatingRoleFor: (userId: string) => boolean;
  isUpdatingStatusFor: (userId: string) => boolean;
}

const formatDate = (value: string | null) => {
  if (!value) {
    return 'Never';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

const roleOptions: UserRole[] = ['admin', 'partner', 'associate'];

const roleLabelMap: Record<UserRole, string> = {
  admin: 'Admin',
  partner: 'Partner',
  associate: 'Associate',
};

export const RbacUsersTable = ({
  users,
  currentUserId,
  onRoleChange,
  onStatusChange,
  isUpdatingRoleFor,
  isUpdatingStatusFor,
}: RbacUsersTableProps) => (
  <div className="overflow-x-auto rounded-panel border border-line bg-white shadow-panel">
    <table className="min-w-full divide-y divide-line text-left">
      <thead className="bg-mist/70">
        <tr className="text-xs uppercase tracking-wide text-steel">
          <th className="px-4 py-3 font-medium">Name</th>
          <th className="px-4 py-3 font-medium">Email</th>
          <th className="px-4 py-3 font-medium">Role</th>
          <th className="px-4 py-3 font-medium">Status</th>
          <th className="px-4 py-3 font-medium">Last Login</th>
          <th className="px-4 py-3 font-medium">Created At</th>
          <th className="px-4 py-3 font-medium">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line text-sm text-ink">
        {users.map((user) => {
          const rolePending = isUpdatingRoleFor(user.id);
          const statusPending = isUpdatingStatusFor(user.id);

          return (
            <tr key={user.id} className="align-top">
              <td className="px-4 py-3 font-medium">{user.name || 'Unknown user'}</td>
              <td className="px-4 py-3 text-steel">{user.email}</td>
              <td className="px-4 py-3">
                <select
                  className="w-full rounded-md border-line text-sm"
                  value={user.role}
                  disabled={rolePending || statusPending}
                  onChange={(event) => {
                    const nextRole = event.target.value as UserRole;
                    void onRoleChange({ userId: user.id, role: nextRole });
                  }}
                >
                  {roleOptions.map((role) => (
                    <option key={role} value={role}>
                      {roleLabelMap[role]}
                    </option>
                  ))}
                </select>
                {rolePending ? <p className="mt-1 text-xs text-steel">Updating role...</p> : null}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                    user.isActive ? 'bg-[#E6F3ED] text-success' : 'bg-[#FBEAEA] text-danger'
                  }`}
                >
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-4 py-3 text-steel">{formatDate(user.lastLoginAt)}</td>
              <td className="px-4 py-3 text-steel">{formatDate(user.createdAt)}</td>
              <td className="px-4 py-3">
                <Button
                  variant={user.isActive ? 'danger' : 'secondary'}
                  disabled={statusPending || user.id === currentUserId}
                  onClick={() => {
                    void onStatusChange({ userId: user.id, isActive: !user.isActive });
                  }}
                >
                  {statusPending ? 'Saving...' : user.isActive ? 'Deactivate' : 'Activate'}
                </Button>
                {user.id === currentUserId ? <p className="mt-1 text-xs text-steel">Current user</p> : null}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);
