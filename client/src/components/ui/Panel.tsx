import type { PropsWithChildren } from 'react';
import { cn } from '@/utils/classNames';

interface PanelProps {
  className?: string;
}

export const Panel = ({ children, className }: PropsWithChildren<PanelProps>) => (
  <section className={cn('rounded-panel border border-line bg-white p-4 shadow-panel', className)}>{children}</section>
);
