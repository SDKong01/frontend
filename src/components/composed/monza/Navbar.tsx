import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Menu } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/contexts/auth";
import Link from "next/link";
import UserNav from "@/components/layouts/UserNav";
import AppsMenuPopup from "@/components/layouts/AppsMenuPopup";

const monzaIcon = "/icons/logos/monzaColorLogo.svg";

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, signOut, isAuthenticated } = useAuth();

  // Determine active section based on pathname
  const getActiveSection = () => {
    if (pathname === "/monza") return "dashboard";
    if (pathname.startsWith("/monza/cube-designer")) return "cubeDesign";
    if (pathname.startsWith("/monza/cube-library")) return "library";
    if (pathname.startsWith("/monza/report-studio")) return "reports";
    if (pathname.startsWith("/monza/report-catalog")) return "catalog";
    return "dashboard";
  };

  const activeSection = getActiveSection();

  const getUserDisplayName = () => {
    return user?.profile?.name || user?.profile?.preferred_username || user?.profile?.email || "User";
  };

  const getUserInitials = () => {
    const name = user?.profile?.name || user?.profile?.preferred_username || "";
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const signOutHandler = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Brand */}
          <div className="flex-shrink-0">
            <Link href="/">
              <Image src={monzaIcon} alt="Monza" width={132} height={32} priority />
            </Link>
          </div>

          {/* Desktop Navigation - Centered */}
          <div className="hidden md:flex flex-1 items-center justify-center">
            <div className="flex items-center space-x-1">
              <Link
                href="/monza"
                className={`px-4 py-2 cursor-pointer rounded-md text-sm font-medium transition-colors ${activeSection === "dashboard" ? "text-teal-600 bg-teal-50 border border-teal-200" : "text-gray-600 hover:text-teal-600 hover:bg-gray-50"
                  }`}
              >
                Administration
              </Link>
              <Link
                href="/monza/cube-designer"
                className={`px-4 py-2 cursor-pointer rounded-md text-sm font-medium transition-colors ${activeSection === "cubeDesign" ? "text-teal-600 bg-teal-50 border border-teal-200" : "text-gray-600 hover:text-teal-600 hover:bg-gray-50"
                  }`}
              >
                Cube Designer
              </Link>
              <Link
                href="/monza/cube-library"
                className={`px-4 py-2 cursor-pointer rounded-md text-sm font-medium transition-colors ${activeSection === "library" ? "text-teal-600 bg-teal-50 border border-teal-200" : "text-gray-600 hover:text-teal-600 hover:bg-gray-50"
                  }`}
              >
                Cube Library
              </Link>
              <Link
                href="/monza/report-studio"
                className={`px-4 py-2 cursor-pointer rounded-md text-sm font-medium transition-colors ${activeSection === "reports" ? "text-teal-600 bg-teal-50 border border-teal-200" : "text-gray-600 hover:text-teal-600 hover:bg-gray-50"
                  }`}
              >
                Report Studio
              </Link>
              <Link
                href="/monza/report-catalog"
                className={`px-4 py-2 cursor-pointer rounded-md text-sm font-medium transition-colors ${activeSection === "catalog" ? "text-teal-600 bg-teal-50 border border-teal-200" : "text-gray-600 hover:text-teal-600 hover:bg-gray-50"
                  }`}
              >
                Report Catalog
              </Link>
            </div>
          </div>

          {/* User Navigation - Desktop */}
          <div className="hidden md:flex items-center space-x-3">
            <UserNav color="red" />
            <AppsMenuPopup />
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <UserNav color="teal" />
            <Button variant="ghost" size="sm" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-gray-50 border-t border-gray-200">
            <Link
              href="/monza"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${activeSection === "dashboard" ? "text-teal-600 bg-teal-50" : "text-gray-600 hover:text-teal-600 hover:bg-gray-100"
                }`}
            >
              Administration
            </Link>
            <Link
              href="/monza/cube-designer"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${activeSection === "cubeDesign" ? "text-teal-600 bg-teal-50" : "text-gray-600 hover:text-teal-600 hover:bg-gray-100"
                }`}
            >
              Cube Designer
            </Link>
            <Link
              href="/monza/cube-library"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${activeSection === "library" ? "text-teal-600 bg-teal-50" : "text-gray-600 hover:text-teal-600 hover:bg-gray-100"
                }`}
            >
              Cube Library
            </Link>
            <Link
              href="/monza/report-studio"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${activeSection === "reports" ? "text-teal-600 bg-teal-50" : "text-gray-600 hover:text-teal-600 hover:bg-gray-100"
                }`}
            >
              Report Studio
            </Link>
            <Link
              href="/monza/report-catalog"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${activeSection === "catalog" ? "text-teal-600 bg-teal-50" : "text-gray-600 hover:text-teal-600 hover:bg-gray-100"
                }`}
            >
              Report Catalog
            </Link>

            {/* Mobile User Section */}
            {isAuthenticated && user && (
              <div className="pt-3 mt-3 border-t border-gray-200">
                <div className="flex items-center space-x-3 px-3 py-2">
                  <Avatar className="h-8 w-8 bg-teal-100 rounded-full">
                    <AvatarFallback className="font-nunito text-teal-700">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {getUserDisplayName()}
                    </p>
                    <p className="text-xs text-gray-500">{user.profile?.email}</p>
                  </div>
                </div>
                <div className="mt-2 space-y-1">
                  <Link
                    href="/user/my-account"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors text-gray-600 hover:text-teal-600 hover:bg-gray-100"
                  >
                    My Account
                  </Link>
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      signOutHandler();
                    }}
                    className="w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors text-gray-600 hover:text-teal-600 hover:bg-gray-100"
                  >
                    Log out
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </nav>
  );
}
