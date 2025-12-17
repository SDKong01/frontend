"use client";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

// Dynamically import ReportEditor with SSR disabled
const ReportEditor = dynamic(
    () => import("@/features/report/components"),
    { 
        ssr: false,
        loading: () => (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600">Loading Report Editor...</p>
                </div>
            </div>
        )
    }
);

const Reports = () => {
    const router = useRouter();

    return (
        <div className="p-4">
            <ReportEditor />
        </div>
    )
}

export default Reports;