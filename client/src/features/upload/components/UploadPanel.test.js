import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { UploadPanel } from '@/features/upload/components/UploadPanel';
describe('UploadPanel', () => {
    it('hides upload control for non-upload roles', () => {
        render(_jsx(UploadPanel, { canUpload: false, documents: [], onUpload: vi.fn().mockResolvedValue(undefined), onRetry: vi.fn().mockResolvedValue(undefined), onRemove: vi.fn().mockResolvedValue(undefined) }));
        expect(screen.queryByLabelText('Upload PDF')).not.toBeInTheDocument();
        expect(screen.getByText(/cannot upload documents/i)).toBeInTheDocument();
    });
});
