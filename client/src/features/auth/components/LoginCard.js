import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
export const LoginCard = ({ onLogin }) => (_jsxs(Panel, { className: "mx-auto w-full max-w-md p-8", children: [_jsx("p", { className: "text-2xl font-semibold text-ink", children: "LegalMind" }), _jsx("p", { className: "mt-2 text-sm text-steel", children: "Secure legal intelligence for enterprise teams." }), _jsx("p", { className: "mt-6 text-sm text-steel", children: "Sign in with your Auth0 account to access document upload, legal chat, and citation-based review." }), _jsx(Button, { className: "mt-8 w-full", onClick: onLogin, children: "Login" })] }));
