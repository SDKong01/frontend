"use client";
import { Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter, useSearchParams } from 'next/navigation';

function AuthErrorContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const error = searchParams.get('error');

    const getErrorMessage = (errorCode: string | null) => {
        switch (errorCode) {
            case 'callback_failed':
                return 'Authentication callback failed. Please try logging in again.';
            case 'access_denied':
                return 'Access was denied. Please contact your administrator if you believe this is an error.';
            case 'invalid_request':
                return 'Invalid authentication request. Please try again.';
            case 'server_error':
                return 'Server error occurred during authentication. Please try again later.';
            default:
                return 'An unexpected error occurred during authentication. Please try again.';
        }
    };

    const handleRetry = () => {
        router.push('/');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-6">
                <div className="text-center">
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                        <svg
                            className="h-6 w-6 text-red-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                            />
                        </svg>
                    </div>

                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Authentication Error
                    </h3>

                    <p className="text-sm text-gray-600 mb-6">
                        {getErrorMessage(error)}
                    </p>

                    <div className="space-y-3">
                        <Button
                            onClick={handleRetry}
                            className="w-full bg-green-600 hover:bg-green-700 text-white"
                        >
                            Try Again
                        </Button>

                        <Button
                            variant="outline"
                            onClick={() => router.push('/support')}
                            className="w-full"
                        >
                            Contact Support
                        </Button>
                    </div>

                    {error && (
                        <div className="mt-4 p-3 bg-gray-50 rounded text-xs text-gray-500">
                            Error Code: {error}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function AuthError() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        }>
            <AuthErrorContent />
        </Suspense>
    );
}
