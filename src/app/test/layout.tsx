import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Platform Status Dashboard",
  description:
    "Real-time status dashboard for KIMBALL platform. Monitor system health, backend connectivity, platform capabilities, and deployment metrics.",
  openGraph: {
    title: "KIMBALL Platform Status | Real-Time Monitoring",
    description: "Enterprise status dashboard with real-time backend health monitoring and integration tests.",
    // url: `${process.env.NEXT_PUBLIC_APP_URL}/test`
  },
};

export default function TestLayout({ children }: { children: React.ReactNode }) {
  return children;
}

