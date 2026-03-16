import { useMemo, useState } from 'react';
import type { AssistantCitation } from '@/types/chat';
import type { LegalDocument } from '@/types/documents';

export const useDocumentNavigation = (documents: LegalDocument[]) => {
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [pageNumber, setPageNumber] = useState(1);

  const selectedDocument = useMemo(() => {
    if (selectedDocumentId) {
      return documents.find((doc) => doc.id === selectedDocumentId) ?? documents[0] ?? null;
    }

    return documents[0] ?? null;
  }, [documents, selectedDocumentId]);

  const selectDocument = (documentId: string) => {
    setSelectedDocumentId(documentId);
    setPageNumber(1);
  };

  const navigateToCitation = (citation: AssistantCitation) => {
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
