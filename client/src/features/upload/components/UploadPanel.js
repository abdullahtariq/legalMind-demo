import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Panel } from '@/components/ui/Panel';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/ui/Badge';
export const UploadPanel = ({ canUpload, documents, selectedDocumentId, onSelectDocument, onUpload, onRetry, onRemove, }) => {
    const handleUpload = async (event) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }
        await onUpload(file);
        event.target.value = '';
    };
    return (_jsxs(Panel, { children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "text-sm font-semibold text-ink", children: "Documents" }), _jsx("p", { className: "text-xs text-steel", children: "Upload PDF contracts for citation-aware chat." })] }), canUpload ? (_jsxs("label", { className: "inline-flex cursor-pointer items-center rounded-md bg-accent px-3 py-2 text-xs font-medium text-white hover:bg-[#1d3d55]", children: ["Upload PDF", _jsx("input", { type: "file", accept: "application/pdf", className: "hidden", onChange: handleUpload, "aria-label": "Upload PDF" })] })) : null] }), !canUpload ? (_jsx("p", { className: "mt-4 rounded-md border border-line bg-mist p-3 text-xs text-steel", children: "Your role can chat but cannot upload documents in this prototype." })) : null, _jsx("div", { className: "mt-4 space-y-3", children: documents.length === 0 ? (_jsx(EmptyState, { title: "No documents yet", description: "Upload a PDF to enable citation-linked answers." })) : (documents.map((document) => (_jsxs("article", { className: `cursor-pointer rounded-md border p-3 ${selectedDocumentId === document.id ? 'border-accent' : 'border-line'}`, onClick: () => onSelectDocument?.(document.id), children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "truncate text-sm font-medium text-ink", children: document.name }), _jsxs("p", { className: "mt-1 text-xs text-steel", children: ["Progress ", document.progress, "%"] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(StatusBadge, { status: document.status }), _jsx(Button, { variant: "ghost", className: "h-7 w-7 px-0 text-base leading-none text-steel", onClick: (event) => {
                                                event.stopPropagation();
                                                void onRemove(document);
                                            }, "aria-label": `Remove ${document.name}`, children: "x" })] })] }), document.status === 'failed' ? (_jsxs("div", { className: "mt-3 flex items-center justify-between gap-3 rounded-md border border-danger/30 bg-[#FEF4F4] p-2", children: [_jsx("p", { className: "text-xs text-danger", children: document.errorMessage }), _jsx(Button, { className: "text-xs", variant: "secondary", onClick: (event) => {
                                        event.stopPropagation();
                                        void onRetry(document);
                                    }, children: "Retry" })] })) : null] }, document.id)))) })] }));
};
