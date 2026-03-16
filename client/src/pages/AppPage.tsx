/*
File: AppPage.tsx
Purpose: Hosts the main legal workspace experience for authenticated users.
Key Features:
- Composes upload, chat, citation, and PDF viewer workflows
- Injects capability-aware sidebar and per-role upload messaging
Dependencies:
- Parent: app router protected /app route
- Children: MainSplitLayout, Sidebar, workspace feature hooks/components
- External: React
*/

import { useMemo } from 'react';
import { MainSplitLayout } from '@/components/layout/MainSplitLayout';
import { Sidebar } from '@/components/layout/Sidebar';
import { Panel } from '@/components/ui/Panel';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { ChatWorkspace } from '@/features/chat/components/ChatWorkspace';
import { useChatSession } from '@/features/chat/hooks/useChatSession';
import { CitationList } from '@/features/citations/components/CitationList';
import { useCitationSelection } from '@/features/citations/hooks/useCitationSelection';
import { PdfViewerPanel } from '@/features/documents/components/PdfViewerPanel';
import { useDocumentNavigation } from '@/features/documents/hooks/useDocumentNavigation';
import { UploadPanel } from '@/features/upload/components/UploadPanel';
import { useDocumentUploads } from '@/features/upload/hooks/useDocumentUploads';

export const AppPage = () => {
  const { user, capabilities, logout, getAccessTokenSilently } = useCurrentUser();
  const { documents, readyDocuments, uploadFile, retryUpload, removeDocument } = useDocumentUploads();
  const { messages, sendPrompt, isStreaming, interrupt } = useChatSession(user?.id ?? null);
  const { citations, setSelectedAssistantId } = useCitationSelection(messages);
  const { selectedDocument, selectedDocumentId, pageNumber, setPageNumber, selectDocument, navigateToCitation } =
    useDocumentNavigation(readyDocuments);

  const canUpload = capabilities?.canUpload ?? false;
  const canChat = capabilities?.canChat ?? false;

  const panelHeader = useMemo(
    () =>
      canUpload
        ? 'Upload contracts and ask LegalMind for structured legal analysis.'
        : 'You can review chat responses but upload is restricted for your role.',
    [canUpload]
  );

  if (!user || !capabilities) {
    return null;
  }

  return (
    <MainSplitLayout
      sidebar={
        <Sidebar
          user={user}
          capabilities={capabilities}
          onLogout={() => logout({ logoutParams: { returnTo: window.location.origin } })}
        />
      }
      center={
        <div className="flex h-full min-h-0 flex-col gap-4">
          <Panel>
            <p className="text-sm font-semibold text-ink">Legal Workspace</p>
            <p className="mt-1 text-sm text-steel">{panelHeader}</p>
          </Panel>

          <UploadPanel
            canUpload={canUpload}
            documents={documents}
            selectedDocumentId={selectedDocumentId}
            onSelectDocument={selectDocument}
            onUpload={uploadFile}
            onRetry={retryUpload}
            onRemove={removeDocument}
          />

          <div className="min-h-0 flex-1">
            <ChatWorkspace
              canChat={canChat}
              messages={messages}
              isStreaming={isStreaming}
              onSend={(prompt) => sendPrompt(prompt, readyDocuments)}
              onInterrupt={interrupt}
              onSelectAssistantMessage={setSelectedAssistantId}
            />
          </div>
        </div>
      }
      right={
        <div className="flex h-full min-h-0 flex-col gap-4">
          <PdfViewerPanel
            document={selectedDocument}
            pageNumber={pageNumber}
            onPageChange={setPageNumber}
            getAccessTokenSilently={getAccessTokenSilently}
          />
          <CitationList citations={citations} onSelectCitation={navigateToCitation} />
        </div>
      }
    />
  );
};
