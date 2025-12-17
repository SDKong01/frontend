"use client";
import { AuthProvider as OidcAuthProvider } from 'react-oidc-context';
import { ReactNode, useMemo } from 'react';
import { getAuthConfig } from './config';

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const oidcConfig = useMemo(() => getAuthConfig(), []);

    return (
        <OidcAuthProvider {...oidcConfig}>
            {children}
        </OidcAuthProvider>
    );
};
