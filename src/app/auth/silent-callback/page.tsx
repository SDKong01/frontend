"use client";
import { useEffect } from 'react';
import { UserManager } from 'oidc-client-ts';
import { getAuthConfig } from '@/contexts/auth/config';

export default function SilentCallback() {
    useEffect(() => {
        const handleSilentCallback = async () => {
            try {
                const config = getAuthConfig();
                const userManager = new UserManager(config as any);
                await userManager.signinSilentCallback();
            } catch (error) {
                console.error('Silent authentication failed:', error);
            }
        };

        handleSilentCallback();
    }, []);

    // This page should be minimal and not visible to users
    return (
        <div style={{ display: 'none' }}>
            Processing silent authentication...
        </div>
    );
}
