"use client";
import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useAuth } from 'react-oidc-context';

export default function AuthCallback() {
    const router = useRouter();
    const auth = useAuth();
    const processedRef = useRef(false);

    useEffect(() => {
        // Explicitly process the callback if we have callback parameters
        const urlParams = new URLSearchParams(window.location.search);
        const hasCallbackParams = urlParams.has('code') || urlParams.has('state');

        if (hasCallbackParams && !processedRef.current) {
            console.log('Processing OIDC callback with params:', {
                code: urlParams.has('code'),
                state: urlParams.has('state'),
                error: urlParams.get('error')
            });

            // Try to explicitly process the callback
            if (auth && !auth.isLoading) {
                // The react-oidc-context should automatically handle this,
                // but we'll wait for it to process
            }
        }

        console.log('Auth callback - auth state:', {
            isAuthenticated: auth.isAuthenticated,
            isLoading: auth.isLoading,
            error: auth.error,
            processed: processedRef.current,
            hasCallbackParams
        });

        if (processedRef.current) return;

        const timeout = setTimeout(() => {
            if (!processedRef.current) {
                console.error('Auth callback timeout - forcing redirect');
                processedRef.current = true;
                router.replace('/?auth_error=timeout');
            }
        }, 15000);

        if (auth.isAuthenticated && !auth.isLoading) {
            clearTimeout(timeout);
            processedRef.current = true;
            
            // Log successful authentication details
            console.log('✅ Authentication successful!', {
                hasUser: !!auth.user,
                hasAccessToken: !!auth.user?.access_token,
                tokenType: auth.user?.token_type,
                expiresAt: auth.user?.expires_at ? new Date(auth.user.expires_at * 1000).toISOString() : null
            });
            
            auth.clearStaleState?.().catch((error) => {
                console.warn('Failed clearing stale auth state:', error);
            });
            sessionStorage.removeItem('oidc:last-signin-error');

            const returnUrl = sessionStorage.getItem('returnUrl') || '/';
            sessionStorage.removeItem('returnUrl');
            router.replace(returnUrl);
        } else if (auth.error && !auth.isLoading) {
            clearTimeout(timeout);
            processedRef.current = true;
            sessionStorage.setItem('oidc:last-signin-error', Date.now().toString());
            console.error('❌ Auth error - redirecting to home:', auth.error);
            console.error('Error details:', {
                message: auth.error.message,
                name: auth.error.name,
                stack: auth.error.stack,
                error_description: (auth.error as any).error_description,
                error_uri: (auth.error as any).error_uri
            });
            router.replace('/?auth_error=callback_failed');
        }

        // If we're still loading after a short delay, log more info
        if (auth.isLoading && hasCallbackParams) {
            setTimeout(() => {
                if (auth.isLoading) {
                    console.warn('Still loading after callback - checking state...', {
                        isLoading: auth.isLoading,
                        isAuthenticated: auth.isAuthenticated,
                        error: auth.error,
                        user: auth.user
                    });
                }
            }, 2000);
        }

        return () => clearTimeout(timeout);
    }, [auth.isAuthenticated, auth.error, auth.isLoading, router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    Completing authentication...
                </h2>
                <p className="text-gray-600">
                    Please wait while we log you in.
                </p>
                <p className="text-xs text-gray-400 mt-2">
                    Auth state: {auth.isAuthenticated ? 'Authenticated' : 'Not authenticated'}, 
                    Loading: {auth.isLoading ? 'Yes' : 'No'}, 
                    Error: {auth.error ? 'Yes' : 'No'}
                </p>
            </div>
        </div>
    );
}
