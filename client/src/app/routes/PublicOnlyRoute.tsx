import { Navigate, Outlet } from 'react-router-dom';
import { Spinner } from '@/components/ui/Spinner';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';

export const PublicOnlyRoute = () => {
  const { isAuthenticated, isLoading, user } = useCurrentUser();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-steel">
        <Spinner />
      </div>
    );
  }

  if (isAuthenticated && user) {
    return <Navigate to="/app" replace />;
  }

  return <Outlet />;
};
