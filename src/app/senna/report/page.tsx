"use client";
import { useRouter } from "next/navigation";

const Reports = () => {
    const router = useRouter();

    return (
        <div className="p-4">
            <h1>Reports</h1>

            <button
                onClick={() => router.push("/senna/report/new/")}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition cursor-pointer relative z-10"
            >
                + New report
            </button>

            <p>list of existing reports here... coming soon!</p>
        </div>
    )
}

export default Reports;