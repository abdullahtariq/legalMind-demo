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
const EMAIL_ROLE_MAP = {
    'admin@legalmind.com': 'admin',
    'partner@legalmind.com': 'partner',
    'associate@legalmind.com': 'associate',
};
const ROLE_CAPABILITIES = {
    admin: { canUpload: true, canChat: true, canManageUsers: true },
    partner: { canUpload: true, canChat: true, canManageUsers: false },
    associate: { canUpload: false, canChat: true, canManageUsers: false },
};
export const DEFAULT_ROLE = 'associate';
export const getRoleFromEmail = (email) => {
    if (!email) {
        return DEFAULT_ROLE;
    }
    return EMAIL_ROLE_MAP[email.toLowerCase()] ?? DEFAULT_ROLE;
};
export const getRoleCapabilities = (role) => ROLE_CAPABILITIES[role];
