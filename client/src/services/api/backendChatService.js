import { getApiBaseUrl, getAuthHeaders } from '@/services/api/httpClient';
const parseSseEvents = (buffer) => {
    const rawEvents = buffer.split('\n\n');
    const remaining = rawEvents.pop() ?? '';
    const events = rawEvents
        .map((raw) => {
        const lines = raw.split('\n');
        const eventLine = lines.find((line) => line.startsWith('event:'));
        const dataLine = lines.find((line) => line.startsWith('data:'));
        if (!eventLine || !dataLine) {
            return null;
        }
        return {
            event: eventLine.replace('event:', '').trim(),
            data: dataLine.replace('data:', '').trim(),
        };
    })
        .filter((value) => value !== null);
    return { events, remaining };
};
const mapCitations = (citations) => citations.map((citation) => ({
    id: citation.citation_id,
    title: `${citation.filename} (chunk ${citation.chunk_index})`,
    documentId: citation.document_id,
    pageNumber: citation.page_number,
    excerpt: citation.snippet,
}));
export class BackendChatService {
    getAccessToken;
    constructor(getAccessToken) {
        this.getAccessToken = getAccessToken;
    }
    async streamAssistantReply(input) {
        const headers = await getAuthHeaders(this.getAccessToken);
        const response = await fetch(`${getApiBaseUrl()}/chat/stream`, {
            method: 'POST',
            headers: {
                ...headers,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                prompt: input.prompt,
                activeDocumentIds: input.documents.map((document) => document.id),
            }),
            signal: input.signal,
        });
        if (!response.ok || !response.body) {
            throw new Error('Failed to stream assistant response');
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let citations = [];
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                break;
            }
            buffer += decoder.decode(value, { stream: true });
            const parsed = parseSseEvents(buffer);
            buffer = parsed.remaining;
            for (const event of parsed.events) {
                const payload = JSON.parse(event.data);
                if (event.event === 'token') {
                    input.onChunk({ token: String(payload.token ?? ''), done: false });
                }
                if (event.event === 'citation') {
                    const value = (payload.citations ?? []);
                    citations = mapCitations(value);
                }
                if (event.event === 'done') {
                    input.onChunk({ token: '', done: true, citations });
                }
                if (event.event === 'error') {
                    throw new Error(String(payload.message ?? 'Streaming failed'));
                }
            }
        }
    }
}
