import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { LoginCard } from '@/features/auth/components/LoginCard';

export const LoginPage = () => {
  const { loginWithRedirect } = useCurrentUser();

  return (
    <div className="flex min-h-screen items-center justify-center bg-mist p-6">
      <LoginCard onLogin={() => loginWithRedirect()} />
    </div>
  );
};
