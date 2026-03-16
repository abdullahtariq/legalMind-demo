import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
const formatDate = (value) => {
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
const roleOptions = ['admin', 'partner', 'associate'];
const roleLabelMap = {
    admin: 'Admin',
    partner: 'Partner',
    associate: 'Associate',
};
export const RbacUsersTable = ({ users, currentUserId, onRoleChange, onStatusChange, isUpdatingRoleFor, isUpdatingStatusFor, }) => (_jsx("div", { className: "overflow-x-auto rounded-panel border border-line bg-white shadow-panel", children: _jsxs("table", { className: "min-w-full divide-y divide-line text-left", children: [_jsx("thead", { className: "bg-mist/70", children: _jsxs("tr", { className: "text-xs uppercase tracking-wide text-steel", children: [_jsx("th", { className: "px-4 py-3 font-medium", children: "Name" }), _jsx("th", { className: "px-4 py-3 font-medium", children: "Email" }), _jsx("th", { className: "px-4 py-3 font-medium", children: "Role" }), _jsx("th", { className: "px-4 py-3 font-medium", children: "Status" }), _jsx("th", { className: "px-4 py-3 font-medium", children: "Last Login" }), _jsx("th", { className: "px-4 py-3 font-medium", children: "Created At" }), _jsx("th", { className: "px-4 py-3 font-medium", children: "Actions" })] }) }), _jsx("tbody", { className: "divide-y divide-line text-sm text-ink", children: users.map((user) => {
                    const rolePending = isUpdatingRoleFor(user.id);
                    const statusPending = isUpdatingStatusFor(user.id);
                    return (_jsxs("tr", { className: "align-top", children: [_jsx("td", { className: "px-4 py-3 font-medium", children: user.name || 'Unknown user' }), _jsx("td", { className: "px-4 py-3 text-steel", children: user.email }), _jsxs("td", { className: "px-4 py-3", children: [_jsx("select", { className: "w-full rounded-md border-line text-sm", value: user.role, disabled: rolePending || statusPending, onChange: (event) => {
                                            const nextRole = event.target.value;
                                            void onRoleChange({ userId: user.id, role: nextRole });
                                        }, children: roleOptions.map((role) => (_jsx("option", { value: role, children: roleLabelMap[role] }, role))) }), rolePending ? _jsx("p", { className: "mt-1 text-xs text-steel", children: "Updating role..." }) : null] }), _jsx("td", { className: "px-4 py-3", children: _jsx("span", { className: `inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${user.isActive ? 'bg-[#E6F3ED] text-success' : 'bg-[#FBEAEA] text-danger'}`, children: user.isActive ? 'Active' : 'Inactive' }) }), _jsx("td", { className: "px-4 py-3 text-steel", children: formatDate(user.lastLoginAt) }), _jsx("td", { className: "px-4 py-3 text-steel", children: formatDate(user.createdAt) }), _jsxs("td", { className: "px-4 py-3", children: [_jsx(Button, { variant: user.isActive ? 'danger' : 'secondary', disabled: statusPending || user.id === currentUserId, onClick: () => {
                                            void onStatusChange({ userId: user.id, isActive: !user.isActive });
                                        }, children: statusPending ? 'Saving...' : user.isActive ? 'Deactivate' : 'Activate' }), user.id === currentUserId ? _jsx("p", { className: "mt-1 text-xs text-steel", children: "Current user" }) : null] })] }, user.id));
                }) })] }) }));
