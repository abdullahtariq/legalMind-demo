import { Panel } from '@/components/ui/Panel';
import { EmptyState } from '@/components/ui/EmptyState';
import type { AssistantCitation } from '@/types/chat';

interface CitationListProps {
  citations: AssistantCitation[];
  onSelectCitation: (citation: AssistantCitation) => void;
}

export const CitationList = ({ citations, onSelectCitation }: CitationListProps) => (
  <Panel className="overflow-y-auto lg:h-[38%]">
    <p className="text-sm font-semibold text-ink">Citations</p>
    <p className="mt-1 text-xs text-steel">Click a citation to navigate to the referenced page.</p>

    <div className="mt-4 space-y-2">
      {citations.length === 0 ? (
        <EmptyState title="No citations yet" description="Assistant citations appear after a response is generated." />
      ) : (
        citations.map((citation) => (
          <button
            key={citation.id}
            className="w-full rounded-md border border-line bg-mist/40 p-3 text-left hover:bg-mist"
            onClick={() => onSelectCitation(citation)}
          >
            <p className="text-sm font-medium text-ink">{citation.title}</p>
            <p className="mt-1 text-xs text-accent">Page {citation.pageNumber}</p>
            <p className="mt-2 text-xs text-steel">{citation.excerpt}</p>
          </button>
        ))
      )}
    </div>
  </Panel>
);
