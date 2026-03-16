import type { AuthUser } from '@/types/auth';
import type { ChatStreamChunk } from '@/types/chat';
import type { LegalDocument, UploadProgressEvent } from '@/types/documents';

export interface AuthService {
  getCurrentUser(): Promise<AuthUser | null>;
}

export interface DocumentService {
  uploadDocument(file: File, onProgress: (event: UploadProgressEvent) => void): Promise<LegalDocument>;
}

export interface ChatService {
  streamAssistantReply(input: {
    prompt: string;
    documents: LegalDocument[];
    onChunk: (chunk: ChatStreamChunk) => void;
    signal?: AbortSignal;
  }): Promise<void>;
}
