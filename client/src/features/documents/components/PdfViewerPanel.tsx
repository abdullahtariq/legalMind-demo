import { useEffect, useMemo, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import type { LegalDocument } from '@/types/documents';
import { getApiBaseUrl } from '@/services/api/httpClient';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfViewerPanelProps {
  document: LegalDocument | null;
  pageNumber: number;
  onPageChange: (page: number) => void;
  getAccessTokenSilently: () => Promise<string>;
}

export const PdfViewerPanel = ({ document, pageNumber, onPageChange, getAccessTokenSilently }: PdfViewerPanelProps) => {
  const [numPages, setNumPages] = useState(1);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const documentId = document?.id ?? null;

  const controls = useMemo(
    () => ({
      canPrev: pageNumber > 1,
      canNext: pageNumber < numPages,
    }),
    [numPages, pageNumber]
  );

  useEffect(() => {
    if (!documentId) {
      setAccessToken(null);
      setPreviewError(null);
      return;
    }

    let isCancelled = false;
    setPreviewError(null);

    getAccessTokenSilently()
      .then((token) => {
        if (!isCancelled) {
          setAccessToken(token);
        }
      })
      .catch(() => {
        if (!isCancelled) {
          setAccessToken(null);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [documentId, getAccessTokenSilently]);

  const previewSource = useMemo(() => {
    if (!document || !documentId) {
      return null;
    }

    if (accessToken) {
      return {
        url: `${getApiBaseUrl()}/documents/${documentId}/file`,
        httpHeaders: {
          Authorization: `Bearer ${accessToken}`,
        },
      };
    }

    return document.file ?? document.objectUrl ?? null;
  }, [accessToken, document, documentId]);

  if (!document) {
    return <EmptyState title="No active document" description="Upload and index a PDF to review it with citations." />;
  }

  return (
    <Panel className="overflow-hidden lg:h-[60%]">
      <div className="mb-3 flex items-center justify-between">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{document.name}</p>
          <p className="text-xs text-steel">
            Page {pageNumber} of {numPages}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" className="px-2 py-1 text-xs" disabled={!controls.canPrev} onClick={() => onPageChange(pageNumber - 1)}>
            Prev
          </Button>
          <Button variant="secondary" className="px-2 py-1 text-xs" disabled={!controls.canNext} onClick={() => onPageChange(pageNumber + 1)}>
            Next
          </Button>
        </div>
      </div>

      <div className="h-[calc(100%-3.2rem)] overflow-auto rounded-md border border-line bg-mist p-3">
        {previewError ? <p className="mb-2 text-xs text-danger">{previewError}</p> : null}
        {!previewSource ? (
          <p className="text-sm text-steel">Preview unavailable. Re-upload to view this PDF.</p>
        ) : (
          <Document
            file={previewSource}
            onLoadSuccess={(pdf) => {
              setNumPages(pdf.numPages);
              setPreviewError(null);
              if (pageNumber > pdf.numPages) {
                onPageChange(1);
              }
            }}
            onLoadError={(error) => {
              setPreviewError(String(error.message || error));
            }}
            loading={<p className="text-sm text-steel">Loading PDF...</p>}
            error={<p className="text-sm text-danger">Unable to render PDF.</p>}
          >
            <Page pageNumber={pageNumber} width={420} renderTextLayer renderAnnotationLayer />
          </Document>
        )}
      </div>
    </Panel>
  );
};
