/*
File: auth.ts
Purpose: Defines frontend auth user roles and role-based capabilities.
Key Features:
- Strongly typed application roles
- Central capability model consumed by route guards and UI
Dependencies:
- Parent: auth hooks and role mapping config
- Children: None
- External: None
*/

export type UserRole = 'admin' | 'partner' | 'associate';

export interface RoleCapabilities {
  canUpload: boolean;
  canChat: boolean;
  canManageUsers: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}
