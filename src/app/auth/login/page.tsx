"use client";
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/auth';
import Image from 'next/image';
import { useEffect } from 'react';

const logoUrl = "/images/logoKainamNew.svg";

export default function LoginPage() {
    const { signIn, isAuthenticated, isLoading } = useAuth();

    useEffect(() => {
        // If user is already authenticated, redirect to dashboard
        if (isAuthenticated) {
            const returnUrl = sessionStorage.getItem('returnUrl') || '/';
            sessionStorage.removeItem('returnUrl');
            window.location.href = returnUrl;
        }
    }, [isAuthenticated]);

    const handleLogin = async () => {
        try {
            await signIn();
        } catch (error) {
            console.error('Login failed:', error);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
            <div className="max-w-md w-full bg-white shadow-xl rounded-lg p-8">
                <div className="text-center">
                    {/* Logo */}
                    <div className="mb-8">
                        <Image
                            className="h-12 w-auto mx-auto"
                            src={logoUrl}
                            alt="KAINAM Logo"
                            height={48}
                            width={200}
                        />
                    </div>

                    {/* Welcome Message */}
                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">
                            Welcome to KAINAM
                        </h2>
                        <p className="text-gray-600">
                            Sign in to access your data science platform
                        </p>
                    </div>

                    {/* Login Button */}
                    <div className="space-y-4">
                        <Button
                            onClick={handleLogin}
                            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-6 text-lg font-semibold"
                            size="lg"
                        >
                            Sign in with Keycloak
                        </Button>

                        <p className="text-xs text-gray-500">
                            By signing in, you agree to our Terms of Service and Privacy Policy
                        </p>
                    </div>

                    {/* Features Preview */}
                    <div className="mt-8 pt-6 border-t border-gray-200">
                        <p className="text-sm text-gray-600 mb-4">Access to:</p>
                        <div className="grid grid-cols-3 gap-4 text-xs">
                            <div className="text-center">
                                <div className="w-8 h-8 bg-green-100 rounded-full mx-auto mb-2 flex items-center justify-center">
                                    <span className="text-green-600 font-bold">S</span>
                                </div>
                                <p className="text-gray-600">SENNA</p>
                            </div>
                            <div className="text-center">
                                <div className="w-8 h-8 bg-blue-100 rounded-full mx-auto mb-2 flex items-center justify-center">
                                    <span className="text-blue-600 font-bold">K</span>
                                </div>
                                <p className="text-gray-600">KIMBALL</p>
                            </div>
                            <div className="text-center">
                                <div className="w-8 h-8 bg-purple-100 rounded-full mx-auto mb-2 flex items-center justify-center">
                                    <span className="text-purple-600 font-bold">M</span>
                                </div>
                                <p className="text-gray-600">MONZA</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
