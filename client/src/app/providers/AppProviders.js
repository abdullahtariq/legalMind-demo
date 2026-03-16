import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProviderWithConfig } from '@/app/providers/AuthProviderWithConfig';
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
        },
    },
});
export const AppProviders = ({ children }) => (_jsx(QueryClientProvider, { client: queryClient, children: _jsxs(AuthProviderWithConfig, { children: [children, _jsx(Toaster, { richColors: true, position: "top-right" })] }) }));
