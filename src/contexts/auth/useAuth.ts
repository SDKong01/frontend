import { useAuth as useOidcAuth } from 'react-oidc-context';
import { UserProfile, KeycloakRoles, KeycloakResourceAccess } from './types';
import { useCallback } from 'react';

export const useAuth = () => {
    const auth = useOidcAuth();

    // All hooks must be called before any conditional returns
    const signIn = useCallback(async (args?: any) => {
        await auth.signinRedirect(args);
    }, [auth.signinRedirect]);

    const signOut = useCallback(async (args?: any) => {
        await auth.signoutRedirect(args);
    }, [auth.signoutRedirect]);

    const removeUser = useCallback(async () => {
        await auth.removeUser();
    }, [auth.removeUser]);

    // Bypass Logic - now after all hooks
    if (process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true') {
        const mockProfile: UserProfile = {
            sub: 'mock-user-id',
            name: 'John Doe',
            preferred_username: 'mockuser',
            given_name: 'John',
            family_name: 'Doe',
            email: 'mock@kainam.com',
            email_verified: true,
            roles: ['admin', 'user', 'kimball-admin', 'kimball-user', 'monza-admin', 'monza-user', 'senna-admin', 'senna-user'],
            realm_access: { roles: ['admin', 'user', 'kimball-admin', 'kimball-user', 'monza-admin', 'monza-user', 'senna-admin', 'senna-user'] },
            resource_access: { 'kainam-frontend': { roles: ['admin', 'user', 'kimball-admin', 'kimball-user', 'monza-admin', 'monza-user', 'senna-admin', 'senna-user'] } }
        };

        return {
            ...auth,
            user: {
                access_token: 'mock_access_token_bypass',
                id_token: 'mock_id_token',
                refresh_token: 'mock_refresh_token',
                token_type: 'Bearer',
                scope: 'openid profile email',
                profile: mockProfile,
                expires_at: Date.now() + 3600000,
                expired: false,
                toStorageString: () => ''
            },
            profile: mockProfile,
            token: 'mock_access_token_bypass',
            signIn,
            signOut,
            removeUser,
            isAuthenticated: true,
            isLoading: false,
            error: undefined,
            realmAccess: mockProfile.realm_access,
            resourceAccess: mockProfile.resource_access
        };
    }

    // Helper to decode access token payload safely
    const getAccessTokenPayload = () => {
        if (!auth.user?.access_token) return null;
        try {
            // Simple JWT decode
            const base64Url = auth.user.access_token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
        } catch (e) {
            console.error("Error decoding access token", e);
            return null;
        }
    };

    const payload = getAccessTokenPayload();
    // Prefer payload from access token as it usually contains the roles
    const realmAccess: KeycloakRoles | undefined = payload?.realm_access || auth.user?.profile?.realm_access;
    const resourceAccess: KeycloakResourceAccess | undefined = payload?.resource_access || auth.user?.profile?.resource_access;

    return {
        ...auth,
        user: auth.user,
        profile: auth.user?.profile as UserProfile | undefined,
        token: auth.user?.access_token,
        signIn,
        signOut,
        removeUser,
        isAuthenticated: auth.isAuthenticated,
        isLoading: auth.isLoading,
        error: auth.error,
        realmAccess,
        resourceAccess
    };
};
