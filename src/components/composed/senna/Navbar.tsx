"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import UserNav from "@/components/layouts/UserNav";
import AppsMenuPopup from "@/components/layouts/AppsMenuPopup";

const Navbar = () => {
    const pathname = usePathname();
    const sennaLogo = "/icons/logos/SENNALogo.png";

    return (
        <div className="grid grid-cols-4 border-b bg-white items-center font-nunito px-8 z-20">
            <div>
                <Link href="/" passHref>
                    <Image className="h-8 w-auto sm:h-8" src={sennaLogo} alt="logo" height={40} width={160} />
                </Link>
            </div>
            <div className="col-span-2 flex h-16 items-center px-4 justify-center">
                <nav className="flex items-center">
                    <Link
                        href="/senna"
                        className={`text-sm px-3 py-2 font-medium transition-colors rounded-sm hover:text-green-700  ${(pathname === "/senna" || pathname === "/senna/flows/new" || pathname === "/senna/my-account") ? "bg-green-100 text-green-700" : "text-slate-400"}`}
                    >
                        Dashboard
                    </Link>
                    <Link
                        href="/user/wizard"
                        className={`text-sm px-3 py-2 font-medium transition-colors rounded-sm hover:text-green-700  ${pathname === "/user/wizard" ? "bg-green-100 text-green-700" : "text-slate-400"}`}
                    >
                        Wizard
                    </Link>
                </nav>
            </div>
            <div className="flex items-center space-x-4 justify-end">
                <div className="text-slate-400 flex items-center gap-4 text-sm">
                    <UserNav color="green" />
                </div>
                <div className="text-slate-400 flex items-center gap-4 text-sm">
                    {/* Apps Menu Popup */}
                    <AppsMenuPopup />
                </div>
            </div>
        </div>
    );
};

export default Navbar;
