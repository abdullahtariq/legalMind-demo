/*
File: useRbacUsers.ts
Purpose: Manages RBAC user list state and admin mutations through TanStack Query.
Key Features:
- Fetches admin users and caches results
- Exposes role/status mutation handlers with toast feedback
Dependencies:
- Parent: Admin RBAC page
- Children: BackendRbacService and RBAC types
- External: @auth0/auth0-react, @tanstack/react-query, sonner
*/

import { useAuth0 } from '@auth0/auth0-react';
import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BackendRbacService } from '@/features/rbac/api/backendRbacService';
import type { AdminUser, UpdateUserRoleInput, UpdateUserStatusInput } from '@/features/rbac/types/rbac';

const queryKey = ['admin-users'];

export const useRbacUsers = () => {
  const { getAccessTokenSilently } = useAuth0();
  const queryClient = useQueryClient();

  const rbacService = useMemo(
    () =>
      new BackendRbacService(() =>
        getAccessTokenSilently({
          authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE || undefined,
          },
        })
      ),
    [getAccessTokenSilently]
  );

  const usersQuery = useQuery({
    queryKey,
    queryFn: () => rbacService.listUsers(),
  });

  const roleMutation = useMutation({
    mutationFn: (input: UpdateUserRoleInput) => rbacService.updateUserRole(input),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData<AdminUser[]>(queryKey, (current = []) =>
        current.map((item) => (item.id === updatedUser.id ? updatedUser : item))
      );
      toast.success(`Role updated for ${updatedUser.email}`);
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Failed to update role';
      toast.error(message);
    },
  });

  const statusMutation = useMutation({
    mutationFn: (input: UpdateUserStatusInput) => rbacService.updateUserStatus(input),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData<AdminUser[]>(queryKey, (current = []) =>
        current.map((item) => (item.id === updatedUser.id ? updatedUser : item))
      );
      toast.success(`${updatedUser.isActive ? 'Activated' : 'Deactivated'} ${updatedUser.email}`);
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : 'Failed to update status';
      toast.error(message);
    },
  });

  return {
    users: usersQuery.data ?? [],
    isLoading: usersQuery.isLoading,
    isFetching: usersQuery.isFetching,
    isError: usersQuery.isError,
    error: usersQuery.error,
    refetch: usersQuery.refetch,
    updateUserRole: roleMutation.mutateAsync,
    updateUserStatus: statusMutation.mutateAsync,
    isUpdatingRoleFor: (userId: string) => roleMutation.isPending && roleMutation.variables?.userId === userId,
    isUpdatingStatusFor: (userId: string) => statusMutation.isPending && statusMutation.variables?.userId === userId,
  };
};
