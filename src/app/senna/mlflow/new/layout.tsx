"use client";
import { MLFlowProvider } from "@/contexts/mlFlow/store";

export default function MLFlowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MLFlowProvider>
        {children}
    </MLFlowProvider>
  );
}