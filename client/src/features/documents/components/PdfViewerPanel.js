import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { getApiBaseUrl } from '@/services/api/httpClient';
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
export const PdfViewerPanel = ({ document, pageNumber, onPageChange, getAccessTokenSilently }) => {
    const [numPages, setNumPages] = useState(1);
    const [previewError, setPreviewError] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const documentId = document?.id ?? null;
    const controls = useMemo(() => ({
        canPrev: pageNumber > 1,
        canNext: pageNumber < numPages,
    }), [numPages, pageNumber]);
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
        return _jsx(EmptyState, { title: "No active document", description: "Upload and index a PDF to review it with citations." });
    }
    return (_jsxs(Panel, { className: "overflow-hidden lg:h-[60%]", children: [_jsxs("div", { className: "mb-3 flex items-center justify-between", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "truncate text-sm font-semibold text-ink", children: document.name }), _jsxs("p", { className: "text-xs text-steel", children: ["Page ", pageNumber, " of ", numPages] })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { variant: "secondary", className: "px-2 py-1 text-xs", disabled: !controls.canPrev, onClick: () => onPageChange(pageNumber - 1), children: "Prev" }), _jsx(Button, { variant: "secondary", className: "px-2 py-1 text-xs", disabled: !controls.canNext, onClick: () => onPageChange(pageNumber + 1), children: "Next" })] })] }), _jsxs("div", { className: "h-[calc(100%-3.2rem)] overflow-auto rounded-md border border-line bg-mist p-3", children: [previewError ? _jsx("p", { className: "mb-2 text-xs text-danger", children: previewError }) : null, !previewSource ? (_jsx("p", { className: "text-sm text-steel", children: "Preview unavailable. Re-upload to view this PDF." })) : (_jsx(Document, { file: previewSource, onLoadSuccess: (pdf) => {
                            setNumPages(pdf.numPages);
                            setPreviewError(null);
                            if (pageNumber > pdf.numPages) {
                                onPageChange(1);
                            }
                        }, onLoadError: (error) => {
                            setPreviewError(String(error.message || error));
                        }, loading: _jsx("p", { className: "text-sm text-steel", children: "Loading PDF..." }), error: _jsx("p", { className: "text-sm text-danger", children: "Unable to render PDF." }), children: _jsx(Page, { pageNumber: pageNumber, width: 420, renderTextLayer: true, renderAnnotationLayer: true }) }))] })] }));
};
