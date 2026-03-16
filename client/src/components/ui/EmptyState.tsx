interface EmptyStateProps {
  title: string;
  description: string;
}

export const EmptyState = ({ title, description }: EmptyStateProps) => (
  <div className="rounded-panel border border-dashed border-line bg-mist/60 p-6 text-center">
    <p className="text-sm font-semibold text-ink">{title}</p>
    <p className="mt-2 text-sm text-steel">{description}</p>
  </div>
);
