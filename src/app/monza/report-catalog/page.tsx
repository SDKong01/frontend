"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { SavedReport } from "@/services/monza/reportCatalogService";

// ✅ Load ReportCatalog dynamically with SSR disabled
const ReportCatalog = dynamic(
  () => import("@/components/composed/monza/ReportCatalog").then(mod => mod.ReportCatalog),
  { 
    ssr: false,
    loading: () => (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-600">Loading Report Catalog...</p>
        </div>
      </div>
    )
  }
);

interface ReportCatalogPageProps {
  onReportRun?: (report: SavedReport) => void;
  onReportEdit?: (report: SavedReport) => void;
  onReportSelect?: (report: SavedReport) => void;
}

export default function ReportCatalogPage({ 
  onReportRun, 
  onReportEdit, 
  onReportSelect 
}: ReportCatalogPageProps) {
  const router = useRouter();

  const handleRunReport = (report: SavedReport) => {    
    if (onReportRun) {
      // Use custom handler if provided (for staying in same page)
      onReportRun(report);
    } else {
      // Default behavior: navigate to report studio
      try {
        localStorage.setItem('runningReport', JSON.stringify(report));
        router.push('/monza/report-studio');
      } catch (error) {
        console.error('Error in handleRunReport:', error);
      }
    }
  };

  const handleEditReport = (report: SavedReport) => {
    if (onReportEdit) {
      // Use custom handler if provided (for staying in same page)
      onReportEdit(report);
    } else {
      // Default behavior: navigate to report studio
      try {
        localStorage.setItem('editingReport', JSON.stringify(report));
        router.push('/monza/report-studio');
      } catch (error) {
        console.error('❌ Error in handleEditReport:', error);
      }
    }
  };

  const handleSelectReport = (report: SavedReport) => {
    if (onReportSelect) {
      onReportSelect(report);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <ReportCatalog 
        onReportRun={handleRunReport}
        onReportEdit={handleEditReport}
        onReportSelect={handleSelectReport}
      />
    </div>
  );
}
