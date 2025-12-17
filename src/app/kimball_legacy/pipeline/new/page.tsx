"use client";
import Acquire from "@/features/kimball_legacy/acquire/components";
import { ConnAppProvider } from "@/features/kimball_legacy/acquire/contexts/newConnContext";

const AcquirePage = () => {
    return (
        <ConnAppProvider>
            <Acquire />
        </ConnAppProvider>
    );
};

export default AcquirePage;