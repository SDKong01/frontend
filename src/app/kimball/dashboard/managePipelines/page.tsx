"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, GitBranch, Play, Edit, Trash2, Calendar, XCircle, Clock } from "lucide-react";
import { pipelineService, type Pipeline } from "@/services/kimball/pipeline";
import { TopNavbar } from "@/components/composed/kimball/TopNavbar";

/**
 * KIMBALL Platform - Manage Pipelines Page
 *
 * Features:
 * - View all pipelines
 * - Edit pipeline configuration
 * - Run & schedule pipelines
 * - Monitor execution status
 * - Delete pipelines
 */

export default function ManagePipelinesPage() {
  const router = useRouter();
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load pipelines on mount
  useEffect(() => {
    loadPipelines();
  }, []);

  const loadPipelines = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await pipelineService.getPipelines();
      setPipelines(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load pipelines";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const runPipeline = async (pipelineId: string) => {
    // Future: Implement pipeline execution via API
    alert(`Running pipeline: ${pipelineId}\n\nPipeline orchestration coming soon!`);
  };

  const editPipeline = (pipelineId: string) => {
    // Future: Navigate to pipeline editor
    alert(`Editing pipeline: ${pipelineId}\n\nPipeline editor coming soon!`);
  };

  const deletePipeline = async (pipelineId: string, pipelineName: string) => {
    if (!confirm(`Are you sure you want to delete pipeline "${pipelineName}"?`)) {
      return;
    }

    try {
      await pipelineService.deletePipeline(pipelineId);
      alert(`Pipeline "${pipelineName}" deleted successfully`);
      await loadPipelines();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to delete pipeline";
      alert(`Failed to delete pipeline: ${errorMessage}`);
    }
  };
  

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <TopNavbar currentPage="dashboard" />

      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <button onClick={() => router.push("/kimball/dashboard")} className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center">
              <GitBranch className="w-7 h-7 text-green-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manage Pipelines</h1>
              <p className="text-gray-600">View, edit, run, and orchestrate data pipelines</p>
            </div>
          </div>
          <button onClick={() => router.push("/kimball/dashboard/pipeline")} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
            + Create New Pipeline
          </button>
        </div>

        {/* Pipeline Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <div className="text-2xl font-bold text-gray-900 mb-1">{pipelines.length}</div>
            <p className="text-sm text-gray-600">Total Pipelines</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <div className="text-2xl font-bold text-green-600 mb-1">{pipelines.filter(p => p.status?.toLowerCase() === "completed").length}</div>
            <p className="text-sm text-gray-600">Completed</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <div className="text-2xl font-bold text-blue-600 mb-1">{pipelines.filter(p => p.status?.toLowerCase() === "running").length}</div>
            <p className="text-sm text-gray-600">Running</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <div className="text-2xl font-bold text-red-600 mb-1">{pipelines.filter(p => p.status?.toLowerCase() === "failed").length}</div>
            <p className="text-sm text-gray-600">Failed</p>
          </div>
        </div>

        {/* Pipelines List */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">All Pipelines</h2>
          </div>

          <div className="p-6">
            {loading && (
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-600 mt-4">Loading pipelines...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                <XCircle className="w-5 h-5 text-red-600" />
                <span className="text-red-800">{error}</span>
                <button onClick={loadPipelines} className="ml-auto px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm">
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && pipelines.length === 0 && (
              <div className="text-center py-12">
                <GitBranch className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No pipelines found</p>
                <button onClick={() => router.push("/wizard")} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  Create Your First Pipeline
                </button>
              </div>
            )}

            {!loading && !error && pipelines.length > 0 && (
              <div className="space-y-4">
                {pipelines.map((pipeline: any, index: number) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-5 hover:border-blue-300 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">{pipeline.name}</h3>
                          {pipeline.status && <span className={`text-xs px-3 py-1 rounded-full font-medium ${(pipeline.status)}`}>{pipeline.status}</span>}
                        </div>

                        {pipeline.description && <p className="text-sm text-gray-600 mb-3">{pipeline.description}</p>}

                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Created: {pipeline.created_at ? new Date(pipeline.created_at).toLocaleDateString() : "N/A"}
                          </span>
                          {pipeline.modified_at && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              Updated: {new Date(pipeline.modified_at).toLocaleDateString()}
                            </span>
                          )}
                          <span className="text-gray-400">•</span>
                          <span className="font-mono">ID:{pipeline.id}</span>
                        </div>

                        {/* Pipeline Metadata */}
                        {pipeline.metadata && Object.keys(pipeline.metadata).length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {Object.entries(pipeline.metadata)
                              .slice(0, 3)
                              .map(([key, value]) => (
                                <span key={key} className="text-xs px-2 py-1 bg-gray-50 text-gray-600 rounded border border-gray-200">
                                  {key}: {String(value)}
                                </span>
                              ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        <button onClick={() => runPipeline(pipeline.id)} className="p-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors" title="Run Pipeline">
                          <Play className="w-5 h-5" />
                        </button>
                        <button onClick={() => editPipeline(pipeline.id)} className="p-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors" title="Edit Pipeline">
                          <Edit className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => deletePipeline(pipeline.id, pipeline.name)}
                          className="p-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                          title="Delete Pipeline"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h3 className="text-lg font-bold text-blue-900 mb-4">Pipeline Orchestration</h3>
          <p className="text-sm text-blue-800 mb-4">Full pipeline orchestration and scheduling capabilities coming soon! You&apos;ll be able to:</p>
          <ul className="space-y-2 text-sm text-blue-700">
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              <span>Schedule pipelines with cron expressions</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              <span>Monitor real-time execution logs</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              <span>Set up dependencies between pipelines</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              <span>Receive alerts on failures</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
