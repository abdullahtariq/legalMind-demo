import { jsx as _jsx } from "react/jsx-runtime";
/*
File: AppRouter.tsx
Purpose: Declares top-level frontend routes and access wrappers.
Key Features:
- Public-only login route
- Authenticated and capability-protected app routes
Dependencies:
- Parent: app root
- Children: ProtectedRoute, PublicOnlyRoute, AppPage, AdminRbacPage, LoginPage
- External: react-router-dom
*/
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from '@/app/routes/ProtectedRoute';
import { PublicOnlyRoute } from '@/app/routes/PublicOnlyRoute';
import { AppPage } from '@/pages/AppPage';
import { AdminRbacPage } from '@/pages/AdminRbacPage';
import { LoginPage } from '@/pages/LoginPage';
const router = createBrowserRouter([
    {
        element: _jsx(PublicOnlyRoute, {}),
        children: [
            {
                path: '/login',
                element: _jsx(LoginPage, {}),
            },
        ],
    },
    {
        element: _jsx(ProtectedRoute, {}),
        children: [
            {
                path: '/app',
                element: _jsx(AppPage, {}),
            },
            {
                element: _jsx(ProtectedRoute, { requiredCapability: "canManageUsers" }),
                children: [
                    {
                        path: '/app/admin/rbac',
                        element: _jsx(AdminRbacPage, {}),
                    },
                ],
            },
        ],
    },
    {
        path: '*',
        element: _jsx(Navigate, { to: "/app", replace: true }),
    },
]);
export const AppRouter = () => _jsx(RouterProvider, { router: router });
