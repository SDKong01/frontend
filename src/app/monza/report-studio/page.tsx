'use client';
import dynamic from 'next/dynamic';

// Dynamically import the client component with SSR disabled
const ReportStudio = dynamic(() => import('@/features/monza/report-studio'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mb-4"></div>
        <p className="text-gray-600 font-medium">Loading Report Studio...</p>
      </div>
    </div>
  ),
});

export default function ReportStudioPage() {
  return <ReportStudio />;
}
