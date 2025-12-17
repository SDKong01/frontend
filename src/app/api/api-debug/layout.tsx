import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "API Debug Console",
  description: "Developer tool for testing KIMBALL backend API connectivity, endpoints, and responses. Includes environment verification, URL construction tests, and CORS validation.",
  robots: {
    index: false, // Don't index debug pages
    follow: false,
  },
};

export default function APIDebugLayout({ children }: { children: React.ReactNode }) {
  return children;
}
