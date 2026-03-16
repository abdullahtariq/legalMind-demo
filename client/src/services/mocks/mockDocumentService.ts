import type { DocumentService } from '@/services/api/contracts';
import type { LegalDocument, UploadProgressEvent } from '@/types/documents';
import { makeId } from '@/utils/ids';
import { nowIso } from '@/utils/datetime';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const createObjectUrl = (file: File) =>
  typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : '';

const phases: Array<{ status: UploadProgressEvent['status']; progress: number; delay: number }> = [
  { status: 'uploading', progress: 25, delay: 500 },
  { status: 'uploading', progress: 55, delay: 700 },
  { status: 'processing', progress: 75, delay: 800 },
  { status: 'indexed', progress: 90, delay: 700 },
  { status: 'ready', progress: 100, delay: 600 },
];

export class MockDocumentService implements DocumentService {
  async uploadDocument(file: File, onProgress: (event: UploadProgressEvent) => void): Promise<LegalDocument> {
    const id = makeId('doc');

    for (const phase of phases) {
      await wait(phase.delay);

      const shouldFail = Math.random() < 0.08 && phase.status !== 'ready';
      if (shouldFail) {
        onProgress({
          documentId: id,
          status: 'failed',
          progress: phase.progress,
          errorMessage: 'Indexing failed. Retry when ready.',
        });

        throw new Error('Document processing failed');
      }

      onProgress({
        documentId: id,
        status: phase.status,
        progress: phase.progress,
      });
    }

    return {
      id,
      name: file.name,
      file,
      objectUrl: createObjectUrl(file),
      status: 'ready',
      progress: 100,
      uploadedAt: nowIso(),
    };
  }
}
