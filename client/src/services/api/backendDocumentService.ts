import type { DocumentService } from '@/services/api/contracts';
import type { LegalDocument, UploadProgressEvent } from '@/types/documents';
import { nowIso } from '@/utils/datetime';
import { getApiBaseUrl, type AccessTokenGetter, getAuthHeaders } from '@/services/api/httpClient';

interface UploadResponse {
  documentId: string;
  status: string;
}

interface DocumentStatusResponse {
  documentId: string;
  status: string;
  progress: number;
  errorMessage?: string | null;
}

interface DocumentRecord {
  id: string;
  original_filename: string;
  status: string;
  uploaded_at: string;
}

interface DocumentListResponse {
  documents: DocumentRecord[];
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const statusProgressMap: Record<UploadProgressEvent['status'], number> = {
  uploading: 25,
  processing: 70,
  indexed: 90,
  ready: 100,
  failed: 100,
};
const normalizeStatus = (value: string): UploadProgressEvent['status'] => {
  if (value === 'uploaded' || value === 'uploading') {
    return 'uploading';
  }

  if (value === 'processing' || value === 'indexed' || value === 'ready' || value === 'failed') {
    return value;
  }

  return 'processing';
};
const createObjectUrl = (file: File) =>
  typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : '';

export class BackendDocumentService implements DocumentService {
  constructor(private readonly getAccessToken: AccessTokenGetter) {}

  async listDocuments(): Promise<LegalDocument[]> {
    const headers = await getAuthHeaders(this.getAccessToken);
    const response = await fetch(`${getApiBaseUrl()}/documents`, { headers });

    if (!response.ok) {
      throw new Error('Failed to fetch documents');
    }

    const payload = (await response.json()) as DocumentListResponse;
    return payload.documents.map((document) => ({
      id: document.id,
      name: document.original_filename,
      status: normalizeStatus(document.status),
      progress: statusProgressMap[normalizeStatus(document.status)] ?? 0,
      uploadedAt: document.uploaded_at,
      errorMessage: normalizeStatus(document.status) === 'failed' ? 'Indexing failed. Retry when ready.' : undefined,
    }));
  }

  async downloadDocumentFile(documentId: string, filename: string): Promise<File> {
    const headers = await getAuthHeaders(this.getAccessToken);
    const response = await fetch(`${getApiBaseUrl()}/documents/${documentId}/file`, { headers });

    if (!response.ok) {
      throw new Error('Failed to download document file');
    }

    const blob = await response.blob();
    return new File([blob], filename, { type: blob.type || 'application/pdf' });
  }

  async deleteDocument(documentId: string): Promise<void> {
    const headers = await getAuthHeaders(this.getAccessToken);
    const response = await fetch(`${getApiBaseUrl()}/documents/${documentId}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      throw new Error('Failed to delete document');
    }
  }

  async uploadDocument(file: File, onProgress: (event: UploadProgressEvent) => void): Promise<LegalDocument> {
    const formData = new FormData();
    formData.append('file', file);

    const headers = await getAuthHeaders(this.getAccessToken);
    const uploadResponse = await fetch(`${getApiBaseUrl()}/documents/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!uploadResponse.ok) {
      throw new Error('Upload failed');
    }

    const uploadPayload = (await uploadResponse.json()) as UploadResponse;
    const documentId = uploadPayload.documentId;

    onProgress({ documentId, status: 'uploading', progress: 25 });

    while (true) {
      await wait(1000);
      const pollHeaders = await getAuthHeaders(this.getAccessToken);
      const statusResponse = await fetch(`${getApiBaseUrl()}/documents/${documentId}/status`, {
        headers: pollHeaders,
      });

      if (!statusResponse.ok) {
        throw new Error('Failed to fetch document status');
      }

      const statusPayload = (await statusResponse.json()) as DocumentStatusResponse;
      const normalizedStatus = normalizeStatus(String(statusPayload.status));
      onProgress({
        documentId,
        status: normalizedStatus,
        progress: statusPayload.progress,
        errorMessage: statusPayload.errorMessage ?? undefined,
      });

      if (normalizedStatus === 'ready') {
        return {
          id: documentId,
          name: file.name,
          file,
          objectUrl: createObjectUrl(file),
          status: 'ready',
          progress: 100,
          uploadedAt: nowIso(),
        };
      }

      if (normalizedStatus === 'failed') {
        throw new Error(statusPayload.errorMessage ?? 'Document processing failed');
      }
    }
  }
}
