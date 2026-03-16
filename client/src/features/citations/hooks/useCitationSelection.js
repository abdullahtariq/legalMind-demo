import { useMemo, useState } from 'react';
export const useCitationSelection = (messages) => {
    const latestAssistantId = useMemo(() => [...messages].reverse().find((message) => message.role === 'assistant')?.id ?? null, [messages]);
    const [selectedAssistantId, setSelectedAssistantId] = useState(null);
    const activeAssistantId = selectedAssistantId ?? latestAssistantId;
    const citations = useMemo(() => {
        if (!activeAssistantId) {
            return [];
        }
        const message = messages.find((item) => item.id === activeAssistantId);
        return message?.citations ?? [];
    }, [activeAssistantId, messages]);
    return {
        citations,
        activeAssistantId,
        setSelectedAssistantId,
    };
};
