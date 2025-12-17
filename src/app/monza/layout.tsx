"use client";

import { Toaster } from '@/components/ui/toaster';
import { ConnectionProvider } from '@/contexts/monza';
import { Navbar } from '@/components/composed/monza/Navbar';
import React from 'react'

export default function MonzaLayout({ children }: { children: React.ReactNode }) {
    return (
        <ConnectionProvider>
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <main className="h-[calc(100vh-64px)]">
                    {children}
                </main>
            </div>
            <Toaster />
        </ConnectionProvider>
    );
}