/*
File: backendRbacService.ts
Purpose: Integrates frontend RBAC management with backend admin endpoints.
Key Features:
- Loads users from GET /admin/users
- Updates user role and active status via PATCH admin APIs
Dependencies:
- Parent: RBAC hooks
- Children: @/features/rbac/types/rbac, @/services/api/httpClient
- External: Fetch API
*/

import { getApiBaseUrl, getAuthHeaders, type AccessTokenGetter } from '@/services/api/httpClient';
import type { UserRole } from '@/types/auth';
import type { AdminUser } from '@/features/rbac/types/rbac';

interface AdminUserResponse {
  id: string;
  auth0_user_id: string;
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

const normalizeRole = (role: string): UserRole => {
  const normalized = role.trim().toLowerCase();

  if (normalized === 'admin' || normalized === 'partner' || normalized === 'associate') {
    return normalized;
  }

  return 'associate';
};

const mapAdminUser = (payload: AdminUserResponse): AdminUser => ({
  id: payload.id,
  auth0UserId: payload.auth0_user_id,
  name: payload.full_name,
  email: payload.email,
  role: normalizeRole(payload.role),
  isActive: payload.is_active,
  lastLoginAt: payload.last_login_at,
  createdAt: payload.created_at,
  updatedAt: payload.updated_at,
});

const getErrorMessage = async (response: Response, fallback: string) => {
  try {
    const payload = (await response.json()) as { detail?: string };

    if (payload.detail) {
      return payload.detail;
    }
  } catch {
    return fallback;
  }

  return fallback;
};

export class BackendRbacService {
  constructor(private readonly getAccessToken: AccessTokenGetter) {}

  async listUsers(): Promise<AdminUser[]> {
    const headers = await getAuthHeaders(this.getAccessToken);
    const response = await fetch(`${getApiBaseUrl()}/admin/users`, { headers });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'Failed to fetch users'));
    }

    const payload = (await response.json()) as AdminUserResponse[];
    return payload.map(mapAdminUser);
  }

  async updateUserRole(input: { userId: string; role: UserRole }): Promise<AdminUser> {
    const headers = await getAuthHeaders(this.getAccessToken);
    const response = await fetch(`${getApiBaseUrl()}/admin/users/${input.userId}/role`, {
      method: 'PATCH',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ role: input.role }),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'Failed to update user role'));
    }

    return mapAdminUser((await response.json()) as AdminUserResponse);
  }

  async updateUserStatus(input: { userId: string; isActive: boolean }): Promise<AdminUser> {
    const headers = await getAuthHeaders(this.getAccessToken);
    const response = await fetch(`${getApiBaseUrl()}/admin/users/${input.userId}/status`, {
      method: 'PATCH',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ is_active: input.isActive }),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'Failed to update user status'));
    }

    return mapAdminUser((await response.json()) as AdminUserResponse);
  }
}
