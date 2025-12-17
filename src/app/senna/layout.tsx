import Navbar from "@/components/composed/senna/Navbar";
import { Toaster } from "@/components/ui/toaster";
import type { Metadata } from "next";


export const metadata: Metadata = {
  title: "Senna",
  description: "AI-native Data Engineering platform that streamlines and accelerates core data engineering processes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-full h-full bg-slate-100">
      <Toaster />
      <div className="flex flex-col w-full bg-gray-100 transition-colors">
        <Navbar />
        {children}
      </div>
    </div>
  );
}