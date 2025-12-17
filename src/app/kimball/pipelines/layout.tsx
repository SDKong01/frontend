import BlueBackground from "@/components/layouts/BlueBackground";
import type { Metadata } from "next";
import { Toaster } from "@/components/ui/toaster";

export default function KimballLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <BlueBackground>
      <main>{children}</main>
      <Toaster />
    </BlueBackground>

  );
}