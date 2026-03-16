/*
File: rbac.ts
Purpose: Defines RBAC admin user data contracts used by frontend feature modules.
Key Features:
- Typed admin user records from backend
- Typed role and mutation payloads for RBAC actions
Dependencies:
- Parent: RBAC API service, hooks, and UI components
- Children: @/types/auth
- External: None
*/

import type { UserRole } from '@/types/auth';

export interface AdminUser {
  id: string;
  auth0UserId: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateUserRoleInput {
  userId: string;
  role: UserRole;
}

export interface UpdateUserStatusInput {
  userId: string;
  isActive: boolean;
}
