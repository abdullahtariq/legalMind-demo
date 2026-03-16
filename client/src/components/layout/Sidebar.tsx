/*
File: Sidebar.tsx
Purpose: Renders left navigation with user identity and role-scoped menu links.
Key Features:
- Shows RBAC menu only when user has user-management capability
- Displays core permissions and logout action
Dependencies:
- Parent: authenticated app pages
- Children: @/components/ui/Button, @/types/auth, @/utils/classNames
- External: react-router-dom
*/

import { NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import type { AuthUser, RoleCapabilities } from '@/types/auth';
import { cn } from '@/utils/classNames';

interface SidebarProps {
  user: AuthUser;
  capabilities: RoleCapabilities;
  onLogout: () => void;
}

const navClassName = ({ isActive }: { isActive: boolean }) =>
  cn(
    'block rounded-md px-3 py-2 text-sm transition-colors',
    isActive ? 'bg-accent text-white' : 'text-ink hover:bg-mist'
  );

const roleLabelMap: Record<AuthUser['role'], string> = {
  admin: 'Admin',
  partner: 'Partner',
  associate: 'Associate',
};

export const Sidebar = ({ user, capabilities, onLogout }: SidebarProps) => (
  <aside className="flex min-w-0 w-full flex-col border-b border-line bg-white p-5 lg:h-full lg:w-64 lg:border-b-0 lg:border-r">
    <div>
      <p className="text-lg font-semibold text-ink">LegalMind</p>
      <p className="mt-1 text-sm text-steel">Enterprise Legal Assistant</p>
    </div>

    <nav className="mt-6 space-y-1" aria-label="Main">
      <NavLink to="/app" end className={navClassName}>
        Workspace
      </NavLink>
      {capabilities.canManageUsers ? (
        <NavLink to="/app/admin/rbac" className={navClassName}>
          RBAC
        </NavLink>
      ) : null}
    </nav>

    <div className="mt-6 min-w-0 rounded-panel border border-line bg-mist p-3">
      <p className="text-xs uppercase tracking-wide text-steel">Signed in as</p>
      <p className="mt-1 break-all text-sm font-semibold text-ink">{user.name}</p>
      <p className="break-all text-xs text-steel">{user.email}</p>
      <p className="mt-2 text-xs font-medium text-accent">Role: {roleLabelMap[user.role]}</p>
    </div>

    <div className="mt-6 text-xs text-steel">
      <p>Permissions:</p>
      <ul className="mt-2 space-y-1">
        <li>Upload: {capabilities.canUpload ? 'Yes' : 'No'}</li>
        <li>Chat: {capabilities.canChat ? 'Yes' : 'No'}</li>
        <li>RBAC: {capabilities.canManageUsers ? 'Yes' : 'No'}</li>
      </ul>
    </div>

    <Button className="mt-5 lg:mt-auto" variant="secondary" onClick={onLogout}>
      Logout
    </Button>
  </aside>
);
