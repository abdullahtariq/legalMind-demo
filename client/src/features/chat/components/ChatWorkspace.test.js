import { jsx as _jsx } from "react/jsx-runtime";
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChatWorkspace } from '@/features/chat/components/ChatWorkspace';
const assistantMessage = {
    id: 'assistant-1',
    role: 'assistant',
    content: 'Legal answer',
    createdAt: new Date().toISOString(),
    citations: [
        {
            id: 'citation-1',
            title: 'Master Service Agreement',
            documentId: 'doc-1',
            pageNumber: 2,
            excerpt: 'sample',
        },
    ],
};
describe('ChatWorkspace', () => {
    it('renders streaming state and supports selecting assistant citations context', async () => {
        const user = userEvent.setup();
        const onSelectAssistantMessage = vi.fn();
        render(_jsx(ChatWorkspace, { canChat: true, messages: [assistantMessage], isStreaming: true, onSend: vi.fn().mockResolvedValue(undefined), onInterrupt: vi.fn(), onSelectAssistantMessage: onSelectAssistantMessage }));
        expect(screen.getByText(/streaming response/i)).toBeInTheDocument();
        expect(screen.getByText(/master service agreement/i)).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: /view citations/i }));
        expect(onSelectAssistantMessage).toHaveBeenCalledWith('assistant-1');
    });
});
