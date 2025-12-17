"use client";
import { useAuth } from '@/contexts/auth';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

interface ProtectedRouteProps {
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export default function ProtectedRoute({ children, fallback }: ProtectedRouteProps) {
    const { isAuthenticated, isLoading, signIn, resourceAccess} = useAuth();
    const pathname = usePathname();


    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            sessionStorage.setItem('returnUrl', pathname);
            // Directly redirect to Keycloak login instead of custom login page
            signIn();
        }
    }, [isAuthenticated, isLoading, pathname, signIn]);

    // Show loading state
    if (isLoading) {
        return fallback || (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    // If not authenticated, don't render children (redirect will happen)
    if (!isAuthenticated) {
        return null;
    }

    // User is authenticated, render protected content
    return <>{children}</>;
}
