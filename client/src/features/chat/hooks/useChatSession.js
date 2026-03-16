import { useMutation } from '@tanstack/react-query';
import { useAuth0 } from '@auth0/auth0-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { BackendChatService } from '@/services/api/backendChatService';
import { makeId } from '@/utils/ids';
import { nowIso } from '@/utils/datetime';
const readStoredMessages = (storageKey) => {
    try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) {
            return [];
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return [];
        }
        return parsed.map((message) => ({
            ...message,
            isStreaming: false,
        }));
    }
    catch {
        return [];
    }
};
export const useChatSession = (sessionId) => {
    const { getAccessTokenSilently } = useAuth0();
    const chatService = useMemo(() => new BackendChatService(() => getAccessTokenSilently({
        authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE || undefined,
        },
    })), [getAccessTokenSilently]);
    const [messages, setMessages] = useState([]);
    const abortRef = useRef(null);
    const storageKey = useMemo(() => (sessionId ? `legalmind:chat:${sessionId}` : null), [sessionId]);
    useEffect(() => {
        if (!storageKey) {
            setMessages([]);
            return;
        }
        setMessages(readStoredMessages(storageKey));
    }, [storageKey]);
    useEffect(() => {
        if (!storageKey) {
            return;
        }
        localStorage.setItem(storageKey, JSON.stringify(messages.map((message) => ({
            ...message,
            isStreaming: false,
        }))));
    }, [messages, storageKey]);
    const streamMutation = useMutation({
        mutationFn: async ({ prompt, documents }) => {
            const userMessage = {
                id: makeId('msg'),
                role: 'user',
                content: prompt,
                createdAt: nowIso(),
            };
            const assistantId = makeId('msg');
            const assistantMessage = {
                id: assistantId,
                role: 'assistant',
                content: '',
                createdAt: nowIso(),
                isStreaming: true,
                citations: [],
            };
            setMessages((current) => [...current, userMessage, assistantMessage]);
            const controller = new AbortController();
            abortRef.current = controller;
            try {
                await chatService.streamAssistantReply({
                    prompt,
                    documents,
                    signal: controller.signal,
                    onChunk: (chunk) => {
                        setMessages((current) => current.map((message) => {
                            if (message.id !== assistantId) {
                                return message;
                            }
                            if (!chunk.done) {
                                return {
                                    ...message,
                                    content: `${message.content}${chunk.token}`,
                                    isStreaming: true,
                                };
                            }
                            return {
                                ...message,
                                isStreaming: false,
                                citations: chunk.citations ?? [],
                            };
                        }));
                    },
                });
            }
            catch {
                setMessages((current) => current.map((message) => message.id === assistantId
                    ? {
                        ...message,
                        isStreaming: false,
                        error: 'Response interrupted. You can retry with a new prompt.',
                    }
                    : message));
                toast.error('Assistant response interrupted');
            }
            finally {
                abortRef.current = null;
            }
        },
    });
    const sendPrompt = useCallback(async (prompt, documents) => {
        await streamMutation.mutateAsync({ prompt, documents });
    }, [streamMutation]);
    const interrupt = useCallback(() => {
        abortRef.current?.abort();
    }, []);
    const latestAssistantMessage = useMemo(() => [...messages].reverse().find((message) => message.role === 'assistant'), [messages]);
    return {
        messages,
        sendPrompt,
        isStreaming: streamMutation.isPending,
        interrupt,
        latestAssistantMessage,
    };
};
