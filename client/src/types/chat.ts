export interface AssistantCitation {
  id: string;
  title: string;
  documentId: string;
  pageNumber: number;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  citations?: AssistantCitation[];
  isStreaming?: boolean;
  error?: string;
}

export interface ChatStreamChunk {
  token: string;
  done: boolean;
  citations?: AssistantCitation[];
}
