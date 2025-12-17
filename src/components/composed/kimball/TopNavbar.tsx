"use client";

/**
 * Top Navbar Component - Consistent across all pages
 *
 * Features:
 * - Kimball logo (max-height 24px)
 * - Navigation links
 * - User authentication
 * - Inter font
 * - Consistent branding
 */

import Link from "next/link";
import Image from "next/image";
import { Settings, Sparkles, FolderKanban, FlaskConical } from "lucide-react";
import UserNav from "@/components/layouts/UserNav";
import AppsMenuPopup from "@/components/layouts/AppsMenuPopup";

const kimballLogo = "/icons/logos/kimballLogo.svg";

interface TopNavbarProps {
  readonly showNavigation?: boolean;
  readonly currentPage?: string;
}


export function TopNavbar({ showNavigation = true, currentPage }: TopNavbarProps) {
  const is_dev = process.env.NEXT_PUBLIC_IS_DEV || "false";

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="w-full px-8 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="h-6 flex items-center">
              <Image
                src={kimballLogo}
                alt="KIMBALL"
                width={120}
                height={24}
                className="h-6 w-auto"
                style={{ filter: "brightness(0) saturate(100%) invert(35%) sepia(91%) saturate(2096%) hue-rotate(212deg) brightness(100%) contrast(92%)" }}
                priority
              />
            </div>
            {/* <div className="h-6 w-px bg-gray-300" />
            <span className="text-sm text-gray-600 font-semibold tracking-wide">PIPELINE STUDIO</span> */}
          </Link>

          {/* Navigation and User Section */}
          <div className="flex-1 flex justify-center">
            {/* Navigation */}
            {showNavigation && (
              <nav className="flex items-center gap-2">
                <Link
                  href="/kimball/administration"
                  className={`text-sm font-semibold transition-all px-5 py-2.5 rounded-lg flex items-center gap-2 ${currentPage === "admin" ? "bg-[#BFDBFE] text-[#1E3A8A]" : "text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  <Settings className="w-4 h-4" />
                  Administration
                </Link>
                <Link
                  href="/kimball/dashboard/pipeline"
                  className={`text-sm font-semibold transition-all px-5 py-2.5 rounded-lg flex items-center gap-2 ${currentPage === "pipeline-studio" ? "bg-[#BFDBFE] text-[#1E3A8A]" : "text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  <Sparkles className="w-4 h-4" />
                  Pipeline Studio
                </Link>
                <Link
                  href="/kimball/pipelines"
                  className={`text-sm font-semibold transition-all px-5 py-2.5 rounded-lg flex items-center gap-2 ${currentPage === "pipelines" ? "bg-[#BFDBFE] text-[#1E3A8A] shadow-md" : "text-gray-700 hover:bg-gray-100"
                    }`}
                >
                  <FolderKanban className="w-4 h-4" />
                  Manage Pipelines
                </Link>
                {is_dev === "true" && (
                  <Link
                    href="/demo"
                    className={`text-sm font-semibold transition-all px-5 py-2.5 rounded-lg flex items-center gap-2 ${currentPage === "demo" ? "bg-orange-100 text-orange-700 " : "text-orange-700 hover:bg-orange-50"
                      }`}
                  >
                    <FlaskConical className="w-4 h-4" />
                    Demo
                  </Link>
                )}

              </nav>
            )}
          </div>
          <div className="flex items-center gap-4">
            {/* User Navigation */}
            <UserNav color="blue" />

            {/* Apps Menu Popup */}
            <AppsMenuPopup />
          </div>
        </div>
      </div>
    </header>
  );
}
