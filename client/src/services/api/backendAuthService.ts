/*
File: backendAuthService.ts
Purpose: Fetches authenticated user profile from backend session API.
Key Features:
- Calls /auth/me with bearer token
- Normalizes backend role casing to frontend role union
Dependencies:
- Parent: useCurrentUser auth hook
- Children: @/services/api/contracts, @/services/api/httpClient, @/types/auth
- External: Fetch API
*/

import type { AuthService } from '@/services/api/contracts';
import type { AuthUser, UserRole } from '@/types/auth';
import { getApiBaseUrl, type AccessTokenGetter, getAuthHeaders } from '@/services/api/httpClient';

interface AuthMeResponse {
  id: string;
  email: string;
  name: string;
  role: string;
}

const maskAuthorizationHeader = (value: string | undefined) => {
  if (!value) {
    return value;
  }

  const token = value.startsWith('Bearer ') ? value.slice(7) : value;
  return `Bearer ${token.slice(0, 12)}...(${token.length})`;
};

const normalizeRole = (role: string): UserRole => {
  const normalized = role.trim().toLowerCase();

  if (normalized === 'admin' || normalized === 'partner' || normalized === 'associate') {
    return normalized;
  }

  return 'associate';
};

export class BackendAuthService implements AuthService {
  constructor(private readonly getAccessToken: AccessTokenGetter) {}

  async getCurrentUser(): Promise<AuthUser | null> {
    const headers = await getAuthHeaders(this.getAccessToken);
    const endpoint = `${getApiBaseUrl()}/auth/me`;
    console.info('[Auth] Sending request to backend', {
      endpoint,
      headers: {
        Authorization: maskAuthorizationHeader(headers.Authorization),
      },
    });

    const response = await fetch(endpoint, { headers });

    if (response.status === 401) {
      console.info('[Auth] Backend returned unauthenticated status', { status: response.status });
      return null;
    }

    if (!response.ok) {
      throw new Error('Failed to fetch current user');
    }

    const payload = (await response.json()) as AuthMeResponse;
    console.info('[Auth] Backend /auth/me response payload', payload);

    return {
      id: payload.id,
      name: payload.name,
      email: payload.email,
      role: normalizeRole(payload.role),
    };
  }
}
