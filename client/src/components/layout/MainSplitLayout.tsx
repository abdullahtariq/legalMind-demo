import type { PropsWithChildren, ReactNode } from 'react';

interface MainSplitLayoutProps {
  sidebar: ReactNode;
  center: ReactNode;
  right: ReactNode;
}

export const MainSplitLayout = ({ sidebar, center, right }: PropsWithChildren<MainSplitLayoutProps>) => (
  <div className="flex min-h-screen flex-col bg-[#F8FAFB] text-ink lg:h-screen lg:flex-row">
    {sidebar}
    <main className="grid min-w-0 flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
      <section className="min-w-0 lg:col-span-7">{center}</section>
      <section className="min-w-0 lg:col-span-5">{right}</section>
    </main>
  </div>
);
