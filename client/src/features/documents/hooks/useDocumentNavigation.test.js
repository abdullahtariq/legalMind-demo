import { renderHook, act } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDocumentNavigation } from '@/features/documents/hooks/useDocumentNavigation';
const makeDoc = (id) => ({
    id,
    name: `${id}.pdf`,
    file: new File(['content'], `${id}.pdf`, { type: 'application/pdf' }),
    objectUrl: 'blob:test',
    status: 'ready',
    progress: 100,
    uploadedAt: new Date().toISOString(),
});
describe('useDocumentNavigation', () => {
    it('navigates to citation page and document', () => {
        const docs = [makeDoc('doc-a'), makeDoc('doc-b')];
        const { result } = renderHook(() => useDocumentNavigation(docs));
        act(() => {
            result.current.navigateToCitation({
                id: 'citation-1',
                title: 'Clause',
                documentId: 'doc-b',
                pageNumber: 4,
                excerpt: 'excerpt',
            });
        });
        expect(result.current.selectedDocument?.id).toBe('doc-b');
        expect(result.current.pageNumber).toBe(4);
    });
});
