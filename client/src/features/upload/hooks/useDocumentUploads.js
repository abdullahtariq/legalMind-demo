import { useMutation } from '@tanstack/react-query';
import { useAuth0 } from '@auth0/auth0-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { BackendDocumentService } from '@/services/api/backendDocumentService';
import { makeId } from '@/utils/ids';
import { nowIso } from '@/utils/datetime';
const mergeProgress = (document, event) => ({
    ...document,
    status: event.status,
    progress: event.progress,
    errorMessage: event.errorMessage,
});
export const useDocumentUploads = () => {
    const { getAccessTokenSilently, user } = useAuth0();
    const documentService = useMemo(() => new BackendDocumentService(() => getAccessTokenSilently({
        authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE || undefined,
        },
    })), [getAccessTokenSilently]);
    const hiddenStorageKey = useMemo(() => `legalmind:hidden-documents:${user?.sub ?? 'anon'}`, [user?.sub]);
    const [documents, setDocuments] = useState([]);
    const [hiddenDocumentIds, setHiddenDocumentIds] = useState(new Set());
    const objectUrlsRef = useRef(new Set());
    const makeObjectUrl = useCallback((file) => {
        if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
            return '';
        }
        const objectUrl = URL.createObjectURL(file);
        objectUrlsRef.current.add(objectUrl);
        return objectUrl;
    }, []);
    const revokeObjectUrl = useCallback((objectUrl) => {
        if (!objectUrl) {
            return;
        }
        objectUrlsRef.current.delete(objectUrl);
        if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
            URL.revokeObjectURL(objectUrl);
        }
    }, []);
    useEffect(() => () => {
        if (typeof URL === 'undefined' || typeof URL.revokeObjectURL !== 'function') {
            objectUrlsRef.current.clear();
            return;
        }
        for (const objectUrl of objectUrlsRef.current) {
            URL.revokeObjectURL(objectUrl);
        }
        objectUrlsRef.current.clear();
    }, []);
    useEffect(() => {
        try {
            const raw = localStorage.getItem(hiddenStorageKey);
            if (!raw) {
                setHiddenDocumentIds(new Set());
                return;
            }
            const parsed = JSON.parse(raw);
            setHiddenDocumentIds(new Set(Array.isArray(parsed) ? parsed : []));
        }
        catch {
            setHiddenDocumentIds(new Set());
        }
    }, [hiddenStorageKey]);
    useEffect(() => {
        localStorage.setItem(hiddenStorageKey, JSON.stringify(Array.from(hiddenDocumentIds)));
    }, [hiddenDocumentIds, hiddenStorageKey]);
    useEffect(() => {
        let isCancelled = false;
        const hydrateDocuments = async () => {
            const savedDocuments = await documentService.listDocuments();
            const visibleDocuments = savedDocuments.filter((document) => !hiddenDocumentIds.has(document.id));
            const hydratedDocuments = await Promise.all(visibleDocuments.map(async (document) => {
                if (document.status !== 'ready') {
                    return document;
                }
                try {
                    const file = await documentService.downloadDocumentFile(document.id, document.name);
                    return {
                        ...document,
                        file,
                        objectUrl: makeObjectUrl(file),
                    };
                }
                catch {
                    return document;
                }
            }));
            if (!isCancelled) {
                setDocuments(hydratedDocuments);
            }
        };
        hydrateDocuments().catch(() => {
            if (!isCancelled) {
                toast.error('Failed to load existing documents');
            }
        });
        return () => {
            isCancelled = true;
        };
    }, [documentService, hiddenDocumentIds, makeObjectUrl]);
    const uploadMutation = useMutation({
        mutationFn: async (file) => {
            const tempId = makeId('pending');
            const objectUrl = makeObjectUrl(file);
            const pendingDocument = {
                id: tempId,
                name: file.name,
                file,
                objectUrl,
                status: 'uploading',
                progress: 0,
                uploadedAt: nowIso(),
            };
            setDocuments((current) => [pendingDocument, ...current]);
            try {
                const readyDocument = await documentService.uploadDocument(file, (event) => {
                    setDocuments((current) => current.map((doc) => doc.id === tempId || doc.id === event.documentId
                        ? mergeProgress({ ...doc, id: event.documentId }, event)
                        : doc));
                });
                setDocuments((current) => current.map((doc) => (doc.id === readyDocument.id || doc.id === tempId ? readyDocument : doc)));
                toast.success(`Document ready: ${file.name}`);
            }
            catch {
                setDocuments((current) => current.map((doc) => doc.id === tempId
                    ? {
                        ...doc,
                        status: 'failed',
                        errorMessage: 'Upload pipeline failed. Retry to continue.',
                    }
                    : doc));
                toast.error(`Upload failed for ${file.name}`);
            }
        },
    });
    const uploadFile = useCallback(async (file) => {
        await uploadMutation.mutateAsync(file);
    }, [uploadMutation]);
    const retryUpload = useCallback(async (document) => {
        if (!document.file) {
            toast.error('Retry unavailable after refresh. Please upload the PDF again.');
            return;
        }
        await uploadFile(document.file);
    }, [uploadFile]);
    const removeDocument = useCallback(async (document) => {
        setDocuments((current) => current.filter((item) => item.id !== document.id));
        setHiddenDocumentIds((current) => {
            const next = new Set(current);
            next.add(document.id);
            return next;
        });
        if (document.id.startsWith('pending')) {
            revokeObjectUrl(document.objectUrl);
            return;
        }
        try {
            await documentService.deleteDocument(document.id);
            revokeObjectUrl(document.objectUrl);
            setHiddenDocumentIds((current) => {
                const next = new Set(current);
                next.delete(document.id);
                return next;
            });
            toast.success(`Removed ${document.name}`);
        }
        catch {
            toast.error(`Removed locally: ${document.name}. Backend delete failed.`);
        }
    }, [documentService, revokeObjectUrl]);
    const readyDocuments = useMemo(() => documents.filter((doc) => doc.status === 'ready'), [documents]);
    return {
        documents,
        readyDocuments,
        uploadFile,
        retryUpload,
        removeDocument,
        isUploading: uploadMutation.isPending,
    };
};
