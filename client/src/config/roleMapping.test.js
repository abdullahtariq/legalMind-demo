/*
File: roleMapping.test.ts
Purpose: Verifies frontend role mapping and capability lookup behavior.
Key Features:
- Confirms email-to-role normalization
- Confirms capability flags for each role
Dependencies:
- Parent: frontend test suite
- Children: @/config/roleMapping
- External: vitest
*/
import { describe, expect, it } from 'vitest';
import { getRoleCapabilities, getRoleFromEmail } from '@/config/roleMapping';
describe('roleMapping', () => {
    it('maps known emails to expected roles', () => {
        expect(getRoleFromEmail('admin@legalmind.com')).toBe('admin');
        expect(getRoleFromEmail('partner@legalmind.com')).toBe('partner');
        expect(getRoleFromEmail('associate@legalmind.com')).toBe('associate');
    });
    it('falls back to associate for unknown email', () => {
        expect(getRoleFromEmail('unknown@legalmind.com')).toBe('associate');
        expect(getRoleFromEmail(undefined)).toBe('associate');
    });
    it('returns role capabilities', () => {
        expect(getRoleCapabilities('admin').canUpload).toBe(true);
        expect(getRoleCapabilities('admin').canManageUsers).toBe(true);
        expect(getRoleCapabilities('associate').canUpload).toBe(false);
        expect(getRoleCapabilities('associate').canManageUsers).toBe(false);
    });
});
