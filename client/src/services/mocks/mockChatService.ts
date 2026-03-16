import type { ChatService } from '@/services/api/contracts';
import type { AssistantCitation } from '@/types/chat';
import type { LegalDocument } from '@/types/documents';
import { makeId } from '@/utils/ids';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const makeCitations = (documents: LegalDocument[]): AssistantCitation[] => {
  if (documents.length === 0) {
    return [];
  }

  const doc = documents[0];

  return [
    {
      id: makeId('cite'),
      title: `${doc.name} - Liability Clause`,
      documentId: doc.id,
      pageNumber: 2,
      excerpt: 'The indemnity obligation survives termination and covers third-party claims.',
    },
    {
      id: makeId('cite'),
      title: `${doc.name} - Governing Law`,
      documentId: doc.id,
      pageNumber: 5,
      excerpt: 'This agreement is governed under the laws listed in Section 14.',
    },
  ];
};

const buildLegalAnswer = (prompt: string) => {
  const base = [
    'Based on the uploaded material, the primary legal risk is allocation of liability across termination events.',
    'You should verify that indemnity scope, notice obligations, and governing law language are internally consistent.',
    `For your request ("${prompt}"), focus on obligations triggered by breach, cure period, and post-termination duties.`,
    'A practical next step is to compare these clauses against your fallback playbook before external negotiation.',
  ];

  return base.join(' ');
};

export class MockChatService implements ChatService {
  async streamAssistantReply(input: {
    prompt: string;
    documents: LegalDocument[];
    onChunk: (chunk: { token: string; done: boolean; citations?: AssistantCitation[] }) => void;
    signal?: AbortSignal;
  }): Promise<void> {
    const fullText = buildLegalAnswer(input.prompt);
    const words = fullText.split(' ');

    for (const word of words) {
      if (input.signal?.aborted) {
        throw new Error('Stream interrupted');
      }

      input.onChunk({ token: `${word} `, done: false });
      await wait(70);
    }

    input.onChunk({
      token: '',
      done: true,
      citations: makeCitations(input.documents),
    });
  }
}
