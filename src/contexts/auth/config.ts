import { WebStorageStateStore } from 'oidc-client-ts';
import { AuthProviderProps } from 'react-oidc-context';

export const getAuthConfig = (): AuthProviderProps => {
    // Prioritize window.location.origin to avoid needing NEXT_PUBLIC_APP_URL in client
    const baseUrl = typeof window !== 'undefined' 
        ? window.location.origin 
        : process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    return {
        authority: `${process.env.NEXT_PUBLIC_KEYCLOAK_URL}/realms/${process.env.NEXT_PUBLIC_KEYCLOAK_REALM}`,
        client_id: process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || 'kainam-frontend',
        redirect_uri: `${baseUrl}/auth/callback`,
        post_logout_redirect_uri: baseUrl,
        silent_redirect_uri: `${baseUrl}/auth/silent-callback`,
        response_type: 'code',
        scope: 'openid profile email',
        // Enable PKCE for public clients (automatic in oidc-client-ts, but explicit is better)
        extraQueryParams: {},
        // Disable automatic silent renew to prevent infinite loops
        automaticSilentRenew: false,
        // Disable token refresh on load
        loadUserInfo: false,
        // Reduce token refresh attempts
        includeIdTokenInSilentRenew: false,
        // Disable automatic redirect on token expiry
        revokeTokensOnSignout: true,
        // Do not monitor session to avoid implicit re-login
        monitorSession: false,
        // Use session storage for better security and consistency
        userStore: typeof window !== 'undefined'
            ? new WebStorageStateStore({ store: window.sessionStorage })
            : undefined,
        // Custom event handlers
        onSigninCallback: () => {
            console.log('Signin callback triggered');
            if (typeof window !== 'undefined') {
                delete (window as any).__KAINAM_IN_AUTH_CALLBACK;
            }
        },
        onSignoutCallback: () => {
            console.log('Signout callback triggered');
            localStorage.removeItem("token");
            if (typeof window !== 'undefined') {
                sessionStorage.clear();
            }
        },
    };
};
