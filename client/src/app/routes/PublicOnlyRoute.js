import { jsx as _jsx } from "react/jsx-runtime";
import { Navigate, Outlet } from 'react-router-dom';
import { Spinner } from '@/components/ui/Spinner';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
export const PublicOnlyRoute = () => {
    const { isAuthenticated, isLoading, user } = useCurrentUser();
    if (isLoading) {
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center text-steel", children: _jsx(Spinner, {}) }));
    }
    if (isAuthenticated && user) {
        return _jsx(Navigate, { to: "/app", replace: true });
    }
    return _jsx(Outlet, {});
};
