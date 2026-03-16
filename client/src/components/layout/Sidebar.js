import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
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
import { cn } from '@/utils/classNames';
const navClassName = ({ isActive }) => cn('block rounded-md px-3 py-2 text-sm transition-colors', isActive ? 'bg-accent text-white' : 'text-ink hover:bg-mist');
const roleLabelMap = {
    admin: 'Admin',
    partner: 'Partner',
    associate: 'Associate',
};
export const Sidebar = ({ user, capabilities, onLogout }) => (_jsxs("aside", { className: "flex min-w-0 w-full flex-col border-b border-line bg-white p-5 lg:h-full lg:w-64 lg:border-b-0 lg:border-r", children: [_jsxs("div", { children: [_jsx("p", { className: "text-lg font-semibold text-ink", children: "LegalMind" }), _jsx("p", { className: "mt-1 text-sm text-steel", children: "Enterprise Legal Assistant" })] }), _jsxs("nav", { className: "mt-6 space-y-1", "aria-label": "Main", children: [_jsx(NavLink, { to: "/app", end: true, className: navClassName, children: "Workspace" }), capabilities.canManageUsers ? (_jsx(NavLink, { to: "/app/admin/rbac", className: navClassName, children: "RBAC" })) : null] }), _jsxs("div", { className: "mt-6 min-w-0 rounded-panel border border-line bg-mist p-3", children: [_jsx("p", { className: "text-xs uppercase tracking-wide text-steel", children: "Signed in as" }), _jsx("p", { className: "mt-1 break-all text-sm font-semibold text-ink", children: user.name }), _jsx("p", { className: "break-all text-xs text-steel", children: user.email }), _jsxs("p", { className: "mt-2 text-xs font-medium text-accent", children: ["Role: ", roleLabelMap[user.role]] })] }), _jsxs("div", { className: "mt-6 text-xs text-steel", children: [_jsx("p", { children: "Permissions:" }), _jsxs("ul", { className: "mt-2 space-y-1", children: [_jsxs("li", { children: ["Upload: ", capabilities.canUpload ? 'Yes' : 'No'] }), _jsxs("li", { children: ["Chat: ", capabilities.canChat ? 'Yes' : 'No'] }), _jsxs("li", { children: ["RBAC: ", capabilities.canManageUsers ? 'Yes' : 'No'] })] })] }), _jsx(Button, { className: "mt-5 lg:mt-auto", variant: "secondary", onClick: onLogout, children: "Logout" })] }));
