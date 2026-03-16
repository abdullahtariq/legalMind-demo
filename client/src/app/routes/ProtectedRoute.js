import { jsx as _jsx } from "react/jsx-runtime";
/*
File: ProtectedRoute.tsx
Purpose: Guards authenticated routes and optional capability-restricted routes.
Key Features:
- Redirects unauthenticated users to login
- Renders unauthorized state when capability requirements are not met
Dependencies:
- Parent: app router
- Children: @/components/ui/EmptyState, @/components/ui/Spinner, @/features/auth/hooks/useCurrentUser, @/types/auth
- External: react-router-dom
*/
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { EmptyState } from '@/components/ui/EmptyState';
import { Spinner } from '@/components/ui/Spinner';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
export const ProtectedRoute = ({ requiredCapability }) => {
    const { isLoading, isAuthenticated, user, capabilities } = useCurrentUser();
    const location = useLocation();
    if (isLoading) {
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center text-steel", children: _jsx(Spinner, {}) }));
    }
    if (!isAuthenticated || !user) {
        return _jsx(Navigate, { to: "/login", replace: true, state: { from: location } });
    }
    if (requiredCapability && !capabilities?.[requiredCapability]) {
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-[#F8FAFB] p-6", children: _jsx("div", { className: "w-full max-w-xl", children: _jsx(EmptyState, { title: "Unauthorized", description: "You do not have permission to access this page with your current role." }) }) }));
    }
    return _jsx(Outlet, {});
};
