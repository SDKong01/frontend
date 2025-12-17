"use client";
import BlueBackground from "@/components/layouts/BlueBackground";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <BlueBackground>
      <main>{children}</main>
    </BlueBackground>

  );
}