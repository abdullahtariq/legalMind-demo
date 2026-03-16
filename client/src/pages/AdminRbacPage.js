import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/*
File: AdminRbacPage.tsx
Purpose: Provides admin-facing RBAC management UI integrated with backend APIs.
Key Features:
- Loads and displays users in a management table
- Supports role and activation updates with pending/error states
Dependencies:
- Parent: app router /app/admin/rbac route
- Children: Sidebar, RBAC hooks/table, shared UI components
- External: React
*/
import { Sidebar } from '@/components/layout/Sidebar';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Panel } from '@/components/ui/Panel';
import { Spinner } from '@/components/ui/Spinner';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { RbacUsersTable } from '@/features/rbac/components/RbacUsersTable';
import { useRbacUsers } from '@/features/rbac/hooks/useRbacUsers';
export const AdminRbacPage = () => {
    const { user, capabilities, logout } = useCurrentUser();
    const { users, isLoading, isFetching, isError, error, refetch, updateUserRole, updateUserStatus, isUpdatingRoleFor, isUpdatingStatusFor, } = useRbacUsers();
    if (!user || !capabilities) {
        return null;
    }
    return (_jsxs("div", { className: "flex min-h-screen flex-col bg-[#F8FAFB] text-ink lg:h-screen lg:flex-row", children: [_jsx(Sidebar, { user: user, capabilities: capabilities, onLogout: () => logout({ logoutParams: { returnTo: window.location.origin } }) }), _jsx("main", { className: "min-w-0 flex-1 p-4 lg:p-6", children: _jsxs("div", { className: "mx-auto flex w-full max-w-7xl flex-col gap-4", children: [_jsx(Panel, { children: _jsxs("div", { className: "flex items-start justify-between gap-3", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-ink", children: "RBAC Management" }), _jsx("p", { className: "mt-1 text-sm text-steel", children: "Manage user roles and activation state for admin, partner, and associate accounts." })] }), isFetching ? _jsx("p", { className: "text-xs text-steel", children: "Refreshing..." }) : null] }) }), isLoading ? (_jsx(Panel, { className: "flex min-h-56 items-center justify-center", children: _jsx(Spinner, {}) })) : null, !isLoading && isError ? (_jsxs(Panel, { children: [_jsx(EmptyState, { title: "Unable to load users", description: error instanceof Error ? error.message : 'Something went wrong while loading users.' }), _jsx("div", { className: "mt-4 flex justify-center", children: _jsx(Button, { variant: "secondary", onClick: () => void refetch(), children: "Retry" }) })] })) : null, !isLoading && !isError && users.length === 0 ? (_jsx(Panel, { children: _jsx(EmptyState, { title: "No users found", description: "No users were returned from the admin users endpoint." }) })) : null, !isLoading && !isError && users.length > 0 ? (_jsx(RbacUsersTable, { users: users, currentUserId: user.id, onRoleChange: updateUserRole, onStatusChange: updateUserStatus, isUpdatingRoleFor: isUpdatingRoleFor, isUpdatingStatusFor: isUpdatingStatusFor })) : null] }) })] }));
};
