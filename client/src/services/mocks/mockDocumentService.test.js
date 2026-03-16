import { describe, expect, it, vi } from 'vitest';
import { MockDocumentService } from '@/services/mocks/mockDocumentService';
describe('MockDocumentService', () => {
    it('emits upload statuses through ready state', async () => {
        const service = new MockDocumentService();
        const statuses = [];
        const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0.9);
        const file = new File(['pdf'], 'sample.pdf', { type: 'application/pdf' });
        const result = await service.uploadDocument(file, (event) => {
            statuses.push(event.status);
        });
        expect(result.status).toBe('ready');
        expect(statuses).toContain('uploading');
        expect(statuses).toContain('processing');
        expect(statuses).toContain('indexed');
        expect(statuses.at(-1)).toBe('ready');
        randomSpy.mockRestore();
    });
});
