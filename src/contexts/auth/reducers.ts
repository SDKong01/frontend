import { UserManager } from 'oidc-client-ts';
import { getAuthConfig } from './config';

// Create UserManager instance
let userManager: UserManager | null = null;

export const getUserManager = () => {
    if (typeof window === 'undefined') {
        return null; // Server-side rendering
    }

    

    if (!userManager) {
        // Initialize with the shared config to ensure access to the same storage
        userManager = new UserManager(getAuthConfig() as any);
    }

    return userManager;
};

// Helper to get access token for API calls (non-hook)
export const getAccessToken = async (): Promise<string | null> => {
    const manager = getUserManager();
    if (!manager) return null;

    if (process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true') {
        return 'mock_access_token_bypass';
    }

    try {
        const user = await manager.getUser();
        return user?.access_token ?? null;
    } catch (error) {
        console.error('Failed to resolve access token:', error);
        return null;
    }
};

// Legacy exports if needed by other parts of the app, delegating to the manager
export const signIn = () => getUserManager()?.signinRedirect();
export const signOut = () => getUserManager()?.signoutRedirect();
export const getUser = () => getUserManager()?.getUser();
export const removeUser = () => getUserManager()?.removeUser();
