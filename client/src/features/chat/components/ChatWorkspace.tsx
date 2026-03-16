import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Panel } from '@/components/ui/Panel';
import type { ChatMessage } from '@/types/chat';

interface ChatWorkspaceProps {
  canChat: boolean;
  messages: ChatMessage[];
  isStreaming: boolean;
  onSend: (prompt: string) => Promise<void>;
  onInterrupt: () => void;
  onSelectAssistantMessage: (messageId: string) => void;
}

export const ChatWorkspace = ({
  canChat,
  messages,
  isStreaming,
  onSend,
  onInterrupt,
  onSelectAssistantMessage,
}: ChatWorkspaceProps) => {
  const [prompt, setPrompt] = useState('');
  const latestAssistantId = useMemo(
    () => [...messages].reverse().find((message) => message.role === 'assistant')?.id ?? null,
    [messages]
  );

  const submitPrompt = async () => {
    const value = prompt.trim();

    if (!value || !canChat || isStreaming) {
      return;
    }

    setPrompt('');
    await onSend(value);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <Panel className="flex-1 overflow-y-auto">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <EmptyState
              title="No conversation yet"
              description="Ask a legal question to begin citation-aware analysis."
            />
          ) : (
            messages.map((message) => {
              const isAssistant = message.role === 'assistant';
              const showStreaming = Boolean(message.isStreaming || (isStreaming && isAssistant && message.id === latestAssistantId));

              return (
                <article
                  key={message.id}
                  className={`rounded-md border p-3 ${
                    isAssistant ? 'border-line bg-mist/40' : 'border-accent/20 bg-[#EBF2F7]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wide text-steel">{message.role}</p>
                    {isAssistant ? (
                      <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => onSelectAssistantMessage(message.id)}>
                        View citations
                      </Button>
                    ) : null}
                  </div>

                  {isAssistant ? (
                    <div className="mt-2 whitespace-pre-wrap text-sm text-ink [&_blockquote]:border-l-2 [&_blockquote]:border-line [&_blockquote]:pl-3 [&_code]:rounded [&_code]:bg-mist [&_code]:px-1 [&_li]:ml-4 [&_ol]:list-decimal [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:list-disc">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content || '...'}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{message.content || '...'}</p>
                  )}

                  {showStreaming ? <p className="mt-2 text-xs text-steel">Streaming response...</p> : null}
                  {message.error ? <p className="mt-2 text-xs text-danger">{message.error}</p> : null}

                  {isAssistant && (message.citations?.length ?? 0) > 0 ? (
                    <div className="mt-3 border-t border-line pt-2">
                      <p className="text-xs font-medium text-steel">Citations</p>
                      <ul className="mt-2 space-y-1">
                        {message.citations?.map((citation) => (
                          <li key={citation.id} className="text-xs text-accent">
                            {citation.title} (p.{citation.pageNumber})
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </article>
              );
            })
          )}
        </div>
      </Panel>

      <Panel>
        {!canChat ? <p className="mb-3 text-sm text-danger">Your role cannot chat in this environment.</p> : null}
        <div className="flex gap-3">
          <textarea
            className="h-24 flex-1 resize-none rounded-md border-line text-sm"
            placeholder="Ask LegalMind about obligations, liabilities, or contract risks..."
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                void submitPrompt();
              }
            }}
            disabled={!canChat || isStreaming}
          />
          <div className="flex flex-col gap-2">
            <Button onClick={submitPrompt} disabled={!canChat || isStreaming || prompt.trim().length === 0}>
              Send
            </Button>
            <Button variant="secondary" onClick={onInterrupt} disabled={!isStreaming}>
              Stop
            </Button>
          </div>
        </div>
      </Panel>
    </div>
  );
};
