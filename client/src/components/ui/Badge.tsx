import { cn } from '@/utils/classNames';
import type { DocumentStatus } from '@/types/documents';

const statusStyles: Record<DocumentStatus, string> = {
  uploading: 'bg-[#E8F1F7] text-accent',
  processing: 'bg-[#FFF3E6] text-[#8C5A19]',
  indexed: 'bg-[#ECF5EB] text-success',
  ready: 'bg-[#E6F3ED] text-success',
  failed: 'bg-[#FBEAEA] text-danger',
};

interface StatusBadgeProps {
  status: DocumentStatus;
}

export const StatusBadge = ({ status }: StatusBadgeProps) => (
  <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium capitalize', statusStyles[status])}>{status}</span>
);
