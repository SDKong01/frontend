"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

const kimballLogo = "/icons/logos/kimball-k-logo.png";
const monzaLogo = "/icons/logos/monza_logo.svg";
const sennaLogo = "/icons/logos/senna-Logo.svg";
const miradorLogo = "/icons/logos/mirador-logo.svg";
const playCircleIcon = "/icons/play-circle.svg";
const MenuDotsIcon = "/icons/menu-dots.svg";

const AppsMenuPopup = () => {
  const senna_url = process.env.NEXT_PUBLIC_SENNA_URL || "https://senna-uat.kainam.app";
  const kimball_url = process.env.NEXT_PUBLIC_KIMBALL_REDIRECT_URL || "/kimball/dashboard";

  return (
    <DropdownMenu>
      {/* Trigger button INSIDE the component */}
      <DropdownMenuTrigger asChild>
        <button className="hover:opacity-70 cursor-pointer">
          <Image src={MenuDotsIcon} alt="Menu" width={25} height={25} />
        </button>
      </DropdownMenuTrigger>

      {/* The popup panel */}
      <DropdownMenuContent
        className="bg-white p-2 w-[380px]"
        align="end"
        sideOffset={-30}
      >
        {/* Top Right Icon */}
        <div className="flex justify-end pb-1 border-b border-gray-100">
          <div className="w-8 h-8 flex items-center justify-center">
            <Image src={MenuDotsIcon} alt="Apps Menu" width={25} height={25} />
          </div>
        </div>

        {/* First Row - App Links */}
        <div className="grid grid-cols-4 gap-4 mb-4 pt-1">
          <Link
            href={kimball_url}
            className="flex flex-col items-center gap-1 hover:opacity-70 transition-opacity"
          >
            <div className="w-10 h-10 flex items-center justify-center">
              <Image src={kimballLogo} alt="KIMBALL" width={30} height={30} />
            </div>
            <span className="text-xs font-medium text-gray-700">KIMBALL</span>
          </Link>

          <Link
            href="/monza/cube-designer"
            className="flex flex-col items-center gap-1 hover:opacity-70 transition-opacity"
          >
            <div className="w-10 h-10 flex items-center justify-center">
              <Image src={monzaLogo} alt="MONZA" width={30} height={30} />
            </div>
            <span className="text-xs font-medium text-gray-700">MONZA</span>
          </Link>

          <Link
            href={senna_url}
            className="flex flex-col items-center gap-1 hover:opacity-70 transition-opacity"
          >
            <div className="w-10 h-10 flex items-center justify-center">
              <Image src={sennaLogo} alt="SENNA" width={30} height={30} />
            </div>
            <span className="text-xs font-medium text-gray-700">SENNA</span>
          </Link>

          <Link
            href="/"
            className="flex flex-col items-center gap-1 hover:opacity-70 transition-opacity"
          >
            <div className="w-10 h-10 flex items-center justify-center">
              <Image src={miradorLogo} alt="MIRADOR" width={30} height={30} />
            </div>
            <span className="text-xs font-medium text-gray-700">MIRADOR</span>
          </Link>
        </div>

        {/* Create Buttons Row 1 */}
        {/* <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <button
              key={i}
              className="flex flex-col items-center cursor-pointer hover:opacity-70 transition-opacity"
            >
              <div className="w-10 h-10 flex items-center justify-center">
                <Image src={playCircleIcon} alt="Play" width={30} height={30} />
              </div>
              <span className="text-[10px] text-gray-500">Create [Feature]</span>
            </button>
          ))}
        </div> */}

        {/* Create Buttons Row 2 */}
        {/* <div className="grid grid-cols-4 gap-4 mt-4">
          {[1, 2, 3, 4].map((i) => (
            <button
              key={i}
              className="flex flex-col items-center cursor-pointer hover:opacity-70 transition-opacity"
            >
              <div className="w-10 h-10 flex items-center justify-center">
                <Image src={playCircleIcon} alt="Play" width={30} height={30} />
              </div>
              <span className="text-[10px] text-gray-500">Create [Feature]</span>
            </button>
          ))}
        </div> */}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AppsMenuPopup;
