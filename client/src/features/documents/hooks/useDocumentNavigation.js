import { useMemo, useState } from 'react';
export const useDocumentNavigation = (documents) => {
    const [selectedDocumentId, setSelectedDocumentId] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const selectedDocument = useMemo(() => {
        if (selectedDocumentId) {
            return documents.find((doc) => doc.id === selectedDocumentId) ?? documents[0] ?? null;
        }
        return documents[0] ?? null;
    }, [documents, selectedDocumentId]);
    const selectDocument = (documentId) => {
        setSelectedDocumentId(documentId);
        setPageNumber(1);
    };
    const navigateToCitation = (citation) => {
        setSelectedDocumentId(citation.documentId);
        setPageNumber(citation.pageNumber);
    };
    return {
        selectedDocument,
        selectedDocumentId,
        pageNumber,
        setPageNumber,
        selectDocument,
        navigateToCitation,
    };
};
