import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Auth0Provider } from '@auth0/auth0-react';
const domain = import.meta.env.VITE_AUTH0_DOMAIN;
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const audience = import.meta.env.VITE_AUTH0_AUDIENCE;
const callbackUrl = import.meta.env.VITE_AUTH0_CALLBACK_URL || `${window.location.origin}/app`;
const authScopes = import.meta.env.VITE_AUTH0_SCOPES || 'openid profile email';
const hasAuthConfig = Boolean(domain && clientId);
export const AuthProviderWithConfig = ({ children }) => {
    if (!hasAuthConfig) {
        return (_jsx("div", { className: "flex min-h-screen items-center justify-center bg-mist p-8 text-center", children: _jsxs("div", { className: "max-w-xl rounded-panel border border-line bg-white p-8", children: [_jsx("p", { className: "text-lg font-semibold text-ink", children: "Auth0 configuration missing" }), _jsxs("p", { className: "mt-3 text-sm text-steel", children: ["Set ", _jsx("code", { children: "VITE_AUTH0_DOMAIN" }), " and ", _jsx("code", { children: "VITE_AUTH0_CLIENT_ID" }), " in ", _jsx("code", { children: "client/.env" }), "."] })] }) }));
    }
    return (_jsx(Auth0Provider, { domain: domain, clientId: clientId, authorizationParams: {
            redirect_uri: callbackUrl,
            audience: audience || undefined,
            scope: authScopes,
        }, cacheLocation: "localstorage", useRefreshTokens: true, children: children }));
};
