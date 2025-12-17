"use client";

import { usePathname } from "next/navigation";
import Header from "./MainHeader";

export default function ConditionalHeader() {
  const pathname = usePathname();
  
  // Hide MainHeader for Monza and Kimball routes
  const isMonzaRoute = pathname?.startsWith("/monza");
  const isKimballRoute = pathname?.startsWith("/kimball");
  const isSennaRoute = pathname?.startsWith("/senna");
  const isDemoRoute = pathname?.startsWith("/demo");

  // Return null if on Monza or Kimball or Senna or Demo route (hide MainHeader)
  if (isMonzaRoute || isKimballRoute || isSennaRoute || isDemoRoute) {
    return null;
  }
  
  // Show MainHeader for all other routes
  return <Header />;
}

