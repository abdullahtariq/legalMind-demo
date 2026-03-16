import { jsx as _jsx } from "react/jsx-runtime";
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import { LoginCard } from '@/features/auth/components/LoginCard';
export const LoginPage = () => {
    const { loginWithRedirect } = useCurrentUser();
    return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-mist p-6", children: _jsx(LoginCard, { onLogin: () => loginWithRedirect() }) }));
};
