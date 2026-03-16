import { useMemo, useState } from 'react';
import type { AssistantCitation, ChatMessage } from '@/types/chat';

export const useCitationSelection = (messages: ChatMessage[]) => {
  const latestAssistantId = useMemo(
    () => [...messages].reverse().find((message) => message.role === 'assistant')?.id ?? null,
    [messages]
  );

  const [selectedAssistantId, setSelectedAssistantId] = useState<string | null>(null);

  const activeAssistantId = selectedAssistantId ?? latestAssistantId;

  const citations = useMemo<AssistantCitation[]>(() => {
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
