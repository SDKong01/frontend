"use client";

import React from "react";
import { KimballProvider } from "@/contexts/kimball/KimballContext";
import { KimballLayout } from "@/components/composed/kimball/KimballLayout";
import { Toaster } from "@/components/ui/toaster";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <KimballProvider>
      <KimballLayout>
        <Toaster />
        {children}
      </KimballLayout>
    </KimballProvider>
  );
}
