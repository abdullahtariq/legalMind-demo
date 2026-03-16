import { type PropsWithChildren } from 'react';
import { Auth0Provider } from '@auth0/auth0-react';

const domain = import.meta.env.VITE_AUTH0_DOMAIN;
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const audience = import.meta.env.VITE_AUTH0_AUDIENCE;
const callbackUrl = import.meta.env.VITE_AUTH0_CALLBACK_URL || `${window.location.origin}/app`;
const authScopes = import.meta.env.VITE_AUTH0_SCOPES || 'openid profile email';

const hasAuthConfig = Boolean(domain && clientId);

export const AuthProviderWithConfig = ({ children }: PropsWithChildren) => {
  if (!hasAuthConfig) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist p-8 text-center">
        <div className="max-w-xl rounded-panel border border-line bg-white p-8">
          <p className="text-lg font-semibold text-ink">Auth0 configuration missing</p>
          <p className="mt-3 text-sm text-steel">
            Set <code>VITE_AUTH0_DOMAIN</code> and <code>VITE_AUTH0_CLIENT_ID</code> in <code>client/.env</code>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{
        redirect_uri: callbackUrl,
        audience: audience || undefined,
        scope: authScopes,
      }}
      cacheLocation="localstorage"
      useRefreshTokens
    >
      {children}
    </Auth0Provider>
  );
};
