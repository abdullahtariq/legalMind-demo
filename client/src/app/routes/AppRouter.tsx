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
    element: <PublicOnlyRoute />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/app',
        element: <AppPage />,
      },
      {
        element: <ProtectedRoute requiredCapability="canManageUsers" />,
        children: [
          {
            path: '/app/admin/rbac',
            element: <AdminRbacPage />,
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/app" replace />,
  },
]);

export const AppRouter = () => <RouterProvider router={router} />;
