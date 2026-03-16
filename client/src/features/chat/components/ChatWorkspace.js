import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Panel } from '@/components/ui/Panel';
export const ChatWorkspace = ({ canChat, messages, isStreaming, onSend, onInterrupt, onSelectAssistantMessage, }) => {
    const [prompt, setPrompt] = useState('');
    const latestAssistantId = useMemo(() => [...messages].reverse().find((message) => message.role === 'assistant')?.id ?? null, [messages]);
    const submitPrompt = async () => {
        const value = prompt.trim();
        if (!value || !canChat || isStreaming) {
            return;
        }
        setPrompt('');
        await onSend(value);
    };
    return (_jsxs("div", { className: "flex h-full min-h-0 flex-col gap-4", children: [_jsx(Panel, { className: "flex-1 overflow-y-auto", children: _jsx("div", { className: "space-y-4", children: messages.length === 0 ? (_jsx(EmptyState, { title: "No conversation yet", description: "Ask a legal question to begin citation-aware analysis." })) : (messages.map((message) => {
                        const isAssistant = message.role === 'assistant';
                        const showStreaming = Boolean(message.isStreaming || (isStreaming && isAssistant && message.id === latestAssistantId));
                        return (_jsxs("article", { className: `rounded-md border p-3 ${isAssistant ? 'border-line bg-mist/40' : 'border-accent/20 bg-[#EBF2F7]'}`, children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("p", { className: "text-xs font-semibold uppercase tracking-wide text-steel", children: message.role }), isAssistant ? (_jsx(Button, { variant: "ghost", className: "px-2 py-1 text-xs", onClick: () => onSelectAssistantMessage(message.id), children: "View citations" })) : null] }), isAssistant ? (_jsx("div", { className: "mt-2 whitespace-pre-wrap text-sm text-ink [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-mist [&_code]:px-1 [&_li]:ml-4 [&_ol]:list-decimal [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:list-disc", children: _jsx(ReactMarkdown, { remarkPlugins: [remarkGfm], children: message.content || '...' }) })) : (_jsx("p", { className: "mt-2 whitespace-pre-wrap text-sm text-ink", children: message.content || '...' })), showStreaming ? _jsx("p", { className: "mt-2 text-xs text-steel", children: "Streaming response..." }) : null, message.error ? _jsx("p", { className: "mt-2 text-xs text-danger", children: message.error }) : null, isAssistant && (message.citations?.length ?? 0) > 0 ? (_jsxs("div", { className: "mt-3 border-t border-line pt-2", children: [_jsx("p", { className: "text-xs font-medium text-steel", children: "Citations" }), _jsx("ul", { className: "mt-2 space-y-1", children: message.citations?.map((citation) => (_jsxs("li", { className: "text-xs text-accent", children: [citation.title, " (p.", citation.pageNumber, ")"] }, citation.id))) })] })) : null] }, message.id));
                    })) }) }), _jsxs(Panel, { children: [!canChat ? _jsx("p", { className: "mb-3 text-sm text-danger", children: "Your role cannot chat in this environment." }) : null, _jsxs("div", { className: "flex gap-3", children: [_jsx("textarea", { className: "h-24 flex-1 resize-none rounded-md border-line text-sm", placeholder: "Ask LegalMind about obligations, liabilities, or contract risks...", value: prompt, onChange: (event) => setPrompt(event.target.value), onKeyDown: (event) => {
                                    if (event.key === 'Enter' && !event.shiftKey) {
                                        event.preventDefault();
                                        void submitPrompt();
                                    }
                                }, disabled: !canChat || isStreaming }), _jsxs("div", { className: "flex flex-col gap-2", children: [_jsx(Button, { onClick: submitPrompt, disabled: !canChat || isStreaming || prompt.trim().length === 0, children: "Send" }), _jsx(Button, { variant: "secondary", onClick: onInterrupt, disabled: !isStreaming, children: "Stop" })] })] })] })] }));
};
