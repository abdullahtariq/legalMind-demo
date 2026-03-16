import type { ChangeEvent } from 'react';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/ui/Badge';
import type { LegalDocument } from '@/types/documents';

interface UploadPanelProps {
  canUpload: boolean;
  documents: LegalDocument[];
  selectedDocumentId?: string | null;
  onSelectDocument?: (documentId: string) => void;
  onUpload: (file: File) => Promise<void>;
  onRetry: (document: LegalDocument) => Promise<void>;
  onRemove: (document: LegalDocument) => Promise<void>;
}

export const UploadPanel = ({
  canUpload,
  documents,
  selectedDocumentId,
  onSelectDocument,
  onUpload,
  onRetry,
  onRemove,
}: UploadPanelProps) => {
  const handleUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    await onUpload(file);
    event.target.value = '';
  };

  return (
    <Panel>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold text-ink">Documents</p>
          <p className="text-xs text-steel">Upload PDF contracts for citation-aware chat.</p>
        </div>

        {canUpload ? (
          <label className="inline-flex cursor-pointer items-center rounded-md bg-accent px-3 py-2 text-xs font-medium text-white hover:bg-[#1d3d55]">
            Upload PDF
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleUpload}
              aria-label="Upload PDF"
            />
          </label>
        ) : null}
      </div>

      {!canUpload ? (
        <p className="mt-4 rounded-md border border-line bg-mist p-3 text-xs text-steel">
          Your role can chat but cannot upload documents in this prototype.
        </p>
      ) : null}

      <div className="mt-4 space-y-3">
        {documents.length === 0 ? (
          <EmptyState title="No documents yet" description="Upload a PDF to enable citation-linked answers." />
        ) : (
          documents.map((document) => (
            <article
              key={document.id}
              className={`cursor-pointer rounded-md border p-3 ${selectedDocumentId === document.id ? 'border-accent' : 'border-line'}`}
              onClick={() => onSelectDocument?.(document.id)}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">{document.name}</p>
                  <p className="mt-1 text-xs text-steel">Progress {document.progress}%</p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={document.status} />
                  <Button
                    variant="ghost"
                    className="h-7 w-7 px-0 text-base leading-none text-steel"
                    onClick={(event) => {
                      event.stopPropagation();
                      void onRemove(document);
                    }}
                    aria-label={`Remove ${document.name}`}
                  >
                    x
                  </Button>
                </div>
              </div>

              {document.status === 'failed' ? (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-md border border-danger/30 bg-[#FEF4F4] p-2">
                  <p className="text-xs text-danger">{document.errorMessage}</p>
                  <Button
                    className="text-xs"
                    variant="secondary"
                    onClick={(event) => {
                      event.stopPropagation();
                      void onRetry(document);
                    }}
                  >
                    Retry
                  </Button>
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>
    </Panel>
  );
};
