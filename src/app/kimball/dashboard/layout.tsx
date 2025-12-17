import BlueBackground from "@/components/layouts/BlueBackground";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Kimball",
  description: "AI-native Data Engineering platform that streamlines and accelerates core data engineering processes",
};

export default function KimballLayout({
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