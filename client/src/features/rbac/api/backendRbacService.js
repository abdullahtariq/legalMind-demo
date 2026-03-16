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
import { getApiBaseUrl, getAuthHeaders } from '@/services/api/httpClient';
const normalizeRole = (role) => {
    const normalized = role.trim().toLowerCase();
    if (normalized === 'admin' || normalized === 'partner' || normalized === 'associate') {
        return normalized;
    }
    return 'associate';
};
const mapAdminUser = (payload) => ({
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
const getErrorMessage = async (response, fallback) => {
    try {
        const payload = (await response.json());
        if (payload.detail) {
            return payload.detail;
        }
    }
    catch {
        return fallback;
    }
    return fallback;
};
export class BackendRbacService {
    getAccessToken;
    constructor(getAccessToken) {
        this.getAccessToken = getAccessToken;
    }
    async listUsers() {
        const headers = await getAuthHeaders(this.getAccessToken);
        const response = await fetch(`${getApiBaseUrl()}/admin/users`, { headers });
        if (!response.ok) {
            throw new Error(await getErrorMessage(response, 'Failed to fetch users'));
        }
        const payload = (await response.json());
        return payload.map(mapAdminUser);
    }
    async updateUserRole(input) {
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
        return mapAdminUser((await response.json()));
    }
    async updateUserStatus(input) {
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
        return mapAdminUser((await response.json()));
    }
}
