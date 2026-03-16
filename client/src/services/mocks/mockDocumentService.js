import { makeId } from '@/utils/ids';
import { nowIso } from '@/utils/datetime';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const createObjectUrl = (file) => typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : '';
const phases = [
    { status: 'uploading', progress: 25, delay: 500 },
    { status: 'uploading', progress: 55, delay: 700 },
    { status: 'processing', progress: 75, delay: 800 },
    { status: 'indexed', progress: 90, delay: 700 },
    { status: 'ready', progress: 100, delay: 600 },
];
export class MockDocumentService {
    async uploadDocument(file, onProgress) {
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
