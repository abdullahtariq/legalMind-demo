import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import type { PropsWithChildren } from 'react';
import { AuthProviderWithConfig } from '@/app/providers/AuthProviderWithConfig';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const AppProviders = ({ children }: PropsWithChildren) => (
  <QueryClientProvider client={queryClient}>
    <AuthProviderWithConfig>
      {children}
      <Toaster richColors position="top-right" />
    </AuthProviderWithConfig>
  </QueryClientProvider>
);
