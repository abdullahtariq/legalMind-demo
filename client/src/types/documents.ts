export type DocumentStatus = 'uploading' | 'processing' | 'indexed' | 'ready' | 'failed';

export interface LegalDocument {
  id: string;
  name: string;
  file?: File;
  objectUrl?: string;
  status: DocumentStatus;
  progress: number;
  uploadedAt: string;
  errorMessage?: string;
}

export interface UploadProgressEvent {
  documentId: string;
  status: DocumentStatus;
  progress: number;
  errorMessage?: string;
}
