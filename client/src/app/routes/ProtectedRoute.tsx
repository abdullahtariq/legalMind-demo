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
import type { RoleCapabilities } from '@/types/auth';

interface ProtectedRouteProps {
  requiredCapability?: keyof RoleCapabilities;
}

export const ProtectedRoute = ({ requiredCapability }: ProtectedRouteProps) => {
  const { isLoading, isAuthenticated, user, capabilities } = useCurrentUser();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-steel">
        <Spinner />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (requiredCapability && !capabilities?.[requiredCapability]) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFB] p-6">
        <div className="w-full max-w-xl">
          <EmptyState
            title="Unauthorized"
            description="You do not have permission to access this page with your current role."
          />
        </div>
      </div>
    );
  }

  return <Outlet />;
};
