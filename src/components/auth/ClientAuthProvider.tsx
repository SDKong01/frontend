"use client";
import { useEffect, useState, createContext, useContext } from 'react';
import { AuthProvider as OidcAuthProvider, AuthProviderProps } from 'react-oidc-context';
import { WebStorageStateStore } from 'oidc-client-ts';

const AuthBypassContext = createContext(false);

interface ClientAuthProviderProps {
    children: React.ReactNode;
}

const getOidcConfig = (): AuthProviderProps => {
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

    return {
        authority: `${process.env.NEXT_PUBLIC_KEYCLOAK_URL}/realms/${process.env.NEXT_PUBLIC_KEYCLOAK_REALM}`,
        client_id: process.env.NEXT_PUBLIC_KEYCLOAK_CLIENT_ID || 'kainam-frontend',
        redirect_uri: `${baseUrl}/auth/callback`,
        post_logout_redirect_uri: baseUrl,
        silent_redirect_uri: `${baseUrl}/auth/silent-callback`,
        response_type: 'code',
        scope: 'openid profile email',
        automaticSilentRenew: true,
        includeIdTokenInSilentRenew: true,
        userStore: new WebStorageStateStore({ store: window.localStorage }),
        loadUserInfo: true,
        onSigninCallback: () => {
            // Clean up the URL after successful signin
            window.history.replaceState({}, document.title, window.location.pathname);
        },
        onRemoveUser: () => {
            // Clean up any app-specific data when user is removed
            console.log('User removed from storage');
        }
    };
};

export const ClientAuthProvider: React.FC<ClientAuthProviderProps> = ({ children }) => {
    const [mounted, setMounted] = useState(false);
    const isAuthBypass = process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true';

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        // Return loading state during hydration
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }
    if (isAuthBypass) {
        return <AuthBypassContext.Provider value={true}>{children}</AuthBypassContext.Provider>;
    }

    return (
        <OidcAuthProvider {...getOidcConfig()}>
            <AuthBypassContext.Provider value={false}>{children}</AuthBypassContext.Provider>
        </OidcAuthProvider>
    );
};

export const useAuthBypass = () => useContext(AuthBypassContext);
