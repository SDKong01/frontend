"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { NAVIGATION_ROUTES } from "@/utilities/constants";
import AppsMenuPopup from "./AppsMenuPopup";
import UserNav from "./UserNav";
import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

const BarIcon = "/icons/menu.svg";
const logoUrl = "/icons/logos/kainamLogo.svg";

function MainNav({
  className,
  ...props
}: HTMLAttributes<HTMLElement>) {

  const senna_url = process.env.NEXT_PUBLIC_SENNA_URL || "https://senna-uat.kainam.app";
  const kimball_url = process.env.NEXT_PUBLIC_KIMBALL_REDIRECT_URL || "/kimball/dashboard";

  const pathname = usePathname();
  return (
    <nav className={cn("flex items-center", className)} {...props}>
      <Link
        href="/"
        className={`text-[14px] px-3 py-2 font-medium transition-colors rounded-[4px] hover:text-[#1E3A8A]  ${pathname === "/user/dashboard" ||
          pathname === "/user/flows/new" ||
          pathname === "/user/my-account" ||
          pathname === "/"
          ? "bg-[#BBF7D0] text-[#14532D]"
          : "text-[#94A3B8]"
          }`}
      >
        Dashboard
      </Link>
      <Link
        href={kimball_url}
        className={`text-[14px] px-3 py-2 font-medium transition-colors rounded-[4px] hover:text-[#1E3A8A] ${pathname === "/user/wizard"
          ? "bg-[#BFDBFE] text-[#1E3A8A] "
          : "text-[#94A3B8]"
          }`}
      >
        {/* Tools */}
        KIMBALL
      </Link>
      <Link
        href="/monza/cube-designer"
        className={`text-[14px] px-3 py-2 font-medium transition-colors rounded-[4px] hover:text-[#1E3A8A]  ${pathname === "/user/myflow"
          ? "bg-[#BFDBFE] text-[#1E3A8A]"
          : "text-[#94A3B8]"
          }`}
      >
        MONZA
      </Link>
      <Link
        href={senna_url}
        className={`text-[14px] px-3 py-2 font-medium transition-colors rounded-[4px] hover:text-[#1E3A8A]  ${pathname === "/user/wizard"
          ? "bg-[#BFDBFE] text-[#1E3A8A]"
          : "text-[#94A3B8]"
          }`}
      >
        SENNA
      </Link>
      <Link
        href="/"
        className={`text-[14px] px-3 py-2 font-medium transition-colors rounded-[4px] hover:text-[#1E3A8A]  ${pathname === "/datasets/new"
          ? "bg-[#BFDBFE] text-[#1E3A8A]"
          : "text-[#94A3B8]"
          }`}
      >
        Mirador
      </Link>
    </nav>
  );
}

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

function MobileNav({ isOpen, onClose }: MobileNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut, isAuthenticated } = useAuth();

  const getUserDisplayName = () => {
    return user?.profile?.name || user?.profile?.preferred_username || user?.profile?.email || "User";
  };

  const getUserInitials = () => {
    const name = user?.profile?.name || user?.profile?.preferred_username || "";
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const navItems = [
    { href: NAVIGATION_ROUTES.dashboard, label: "Dashboard" },
    { href: NAVIGATION_ROUTES.kimball, label: "KIMBALL" },
    { href: NAVIGATION_ROUTES.monza, label: "MONZA" },
    { href: NAVIGATION_ROUTES.senna, label: "SENNA" },
    { href: NAVIGATION_ROUTES.mirador, label: "Mirador" },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLButtonElement, MouseEvent>, href: string) => {
    e.preventDefault();
    onClose();
    router.push(href);
  };

  if (!isOpen) return null;

  const signOutHandler = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-black/50 lg:hidden mobile-menu">
      <div className="fixed top-0 left-0 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b">
            <Link href="/" onClick={onClose}>
              <Image
                className="h-6 w-auto"
                src={logoUrl}
                alt="logo"
                height={32}
                width={132}
              />
            </Link>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M18 6L6 18M6 6L18 18"
                  stroke="#94A3B8"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-colors ${pathname === item.href
                    ? "bg-[#BFDBFE] text-[#1E3A8A]"
                    : "text-[#94A3B8] hover:text-[#1E3A8A] hover:bg-gray-50"
                    }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}


const Header = () => {
  const [hidden, setHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        // bajando y no en la parte superior
        setHidden(true);
      } else {
        // subiendo
        setHidden(false);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        isMobileMenuOpen &&
        target &&
        target.classList &&
        target.classList.contains("mobile-menu")
      ) {
        closeMobileMenu();
      }
    },
    [isMobileMenuOpen, closeMobileMenu]
  );

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobileMenuOpen, handleClickOutside]);

  const isDesktop = useMediaQuery("(min-width: 1024px)");

  if (!isDesktop) {
    return (
      <div className={`h-16 grid grid-cols-2 border-b bg-white items-center font-nunito px-[15px] sm:px-[15px] md:px-8 lg:px-8 ${hidden ? "-translate-y-full" : "translate-y-0"}`}>
      </div>
    );
  }

  return (
    <>
      <header
        className={`
      h-16 border-b bg-white font-nunito px-[15px] sm:px-[15px] md:px-8 lg:px-8
      flex items-center justify-between
      transition-transform duration-300
      ${hidden ? "-translate-y-full" : "translate-y-0"}
    `}
      >
        {/* Left: Logo */}
        <div className="flex items-center">
          <Link href="/" passHref>
            <Image
              className="h-8 w-auto sm:h-8"
              src={logoUrl}
              alt="logo"
              height={42}
              width={176}
            />
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        {isDesktop && (
          <div className="flex-1 flex justify-center">
            <MainNav className="hidden lg:flex" />
          </div>
        )}

        {/* Right: User menu + apps popup / mobile burger */}
        <div className="flex items-center gap-4">

          {/* Desktop UserNav */}
          {isDesktop && (
            <div className="text-slate-400 flex items-center gap-4 text-sm">
              <UserNav />
            </div>
          )}

          {/* Mobile Menu Icon */}
          {!isDesktop && (
            <button onClick={toggleMobileMenu}>
              <Image src={BarIcon} alt="Menu" width={20} height={20} />
            </button>
          )}

          {/* Apps Menu Popup */}
          <AppsMenuPopup />
        </div>
      </header>

      {/* Mobile Navigation */}
      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
      />
    </>
  );
};

export default Header;
