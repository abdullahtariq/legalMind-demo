import { useEffect, useMemo } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useQuery } from '@tanstack/react-query';
import { getRoleCapabilities } from '@/config/roleMapping';
import { BackendAuthService } from '@/services/api/backendAuthService';
export const useCurrentUser = () => {
    const { user, isAuthenticated, isLoading: authLoading, loginWithRedirect, logout, getAccessTokenSilently } = useAuth0();
    const authService = useMemo(() => new BackendAuthService(() => getAccessTokenSilently({
        authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE || undefined,
            scope: import.meta.env.VITE_AUTH0_SCOPES || 'openid profile email',
        },
    })), [getAccessTokenSilently]);
    const currentUserQuery = useQuery({
        queryKey: ['current-user', user?.sub],
        enabled: isAuthenticated,
        queryFn: async () => authService.getCurrentUser(),
    });
    useEffect(() => {
        if (!isAuthenticated || !user) {
            return;
        }
        console.info('[Auth0] User authenticated', {
            sub: user.sub,
            email: user.email,
            name: user.name,
        });
    }, [isAuthenticated, user]);
    const appUser = currentUserQuery.data ?? null;
    const capabilities = appUser ? getRoleCapabilities(appUser.role) : null;
    return {
        isLoading: authLoading || currentUserQuery.isLoading,
        isAuthenticated,
        user: appUser,
        capabilities,
        loginWithRedirect,
        logout,
        getAccessTokenSilently,
    };
};
