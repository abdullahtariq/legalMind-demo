/*
File: roleMapping.ts
Purpose: Maps frontend roles to product capabilities.
Key Features:
- Email-to-role fallback mapping for local development
- Central capability lookup for role-aware UI/route control
Dependencies:
- Parent: auth hooks and access control guards
- Children: @/types/auth
- External: None
*/

import type { RoleCapabilities, UserRole } from '@/types/auth';

const EMAIL_ROLE_MAP: Record<string, UserRole> = {
  'admin@legalmind.com': 'admin',
  'partner@legalmind.com': 'partner',
  'associate@legalmind.com': 'associate',
};

const ROLE_CAPABILITIES: Record<UserRole, RoleCapabilities> = {
  admin: { canUpload: true, canChat: true, canManageUsers: true },
  partner: { canUpload: true, canChat: true, canManageUsers: false },
  associate: { canUpload: false, canChat: true, canManageUsers: false },
};

export const DEFAULT_ROLE: UserRole = 'associate';

export const getRoleFromEmail = (email?: string | null): UserRole => {
  if (!email) {
    return DEFAULT_ROLE;
  }

  return EMAIL_ROLE_MAP[email.toLowerCase()] ?? DEFAULT_ROLE;
};

export const getRoleCapabilities = (role: UserRole): RoleCapabilities => ROLE_CAPABILITIES[role];
