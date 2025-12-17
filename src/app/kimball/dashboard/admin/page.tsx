"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Database, Settings, Key, Server, CheckCircle, XCircle } from "lucide-react";
import { acquireService, type DataSource } from "@/services/kimball/acquire";
import { TopNavbar } from "@/components/composed/kimball/TopNavbar";

/**
 * KIMBALL Platform - Administration Page
 *
 * Features:
 * - Data source management
 * - System configuration
 * - API settings
 * - User management (future)
 */

export default function AdminPage() {
  const router = useRouter();
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data sources on mount
  useEffect(() => {
    loadDataSources();
  }, []);

  const loadDataSources = async () => {
    try {
      setLoading(true);
      setError(null);
      const sources = await acquireService.getDataSources();
      setDataSources(sources);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load data sources";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async (sourceId: string) => {
    try {
      const result = await acquireService.testConnection(sourceId);
      alert(`Connection test ${result.success ? "successful" : "failed"}: ${result.message}`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Connection test failed";
      alert(`Connection test failed: ${errorMessage}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
        {/* Top Navbar */}
        <TopNavbar currentPage="dashboard" />
      <div className="max-w-7xl mx-auto px-6 py-8">
        <button onClick={() => router.push("/kimball/dashboard")} className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center">
            <Settings className="w-7 h-7 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Administration</h1>
            <p className="text-gray-600">Manage data sources and system configuration</p>
          </div>
        </div>

        {/* Admin Sections */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Data Sources */}
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Database className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Data Sources</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">Configure connections to PostgreSQL, S3, APIs, and other data sources</p>
            <div className="text-2xl font-bold text-blue-600 mb-2">{dataSources.length}</div>
            <p className="text-xs text-gray-500">Active connections</p>
          </div>

          {/* System Settings */}
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Server className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">System Settings</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">Configure ClickHouse, PostgreSQL, and infrastructure settings</p>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">System Healthy</span>
            </div>
          </div>

          {/* API Configuration */}
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Key className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">API Settings</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">Manage API keys, authentication, and endpoint configuration</p>
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-gray-700">API Key Active</span>
            </div>
          </div>
        </div>

        {/* Data Sources List */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Data Sources</h2>
              <button onClick={() => router.push("/kimball/dashboard/pipeline")} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                + Add Data Source
              </button>
            </div>
          </div>

          <div className="p-6">
            {loading && (
              <div className="text-center py-12">
                <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-600 mt-4">Loading data sources...</p>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
                <XCircle className="w-5 h-5 text-red-600" />
                <span className="text-red-800">{error}</span>
              </div>
            )}

            {!loading && !error && dataSources.length === 0 && (
              <div className="text-center py-12">
                <Database className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No data sources configured</p>
                <button onClick={() => router.push("/kimball/dashboard/pipeline")} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
                  Create Your First Data Source
                </button>
              </div>
            )}

            {!loading && !error && dataSources.length > 0 && (
              <div className="space-y-4">
                {dataSources.map((source: any, index: number) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Database className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{source?.name}</h3>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded">{source.type.toUpperCase()}</span>
                            <span className="text-xs text-gray-500">ID: {source?.id}</span>
                            {source.enabled ? (
                              <span className="flex items-center gap-1 text-xs text-green-600">
                                <CheckCircle className="w-3 h-3" />
                                Enabled
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-xs text-gray-500">
                                <XCircle className="w-3 h-3" />
                                Disabled
                              </span>
                            )}
                          </div>
                          {source.description && <p className="text-sm text-gray-600 mt-2">{source?.description}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => testConnection(source?.id)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
                          Test Connection
                        </button>
                        <button
                          onClick={() => alert("Edit functionality coming soon!")}
                          className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm font-medium"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* System Information */}
        <div className="mt-8 grid md:grid-cols-2 gap-6">
          {/* API Endpoint */}
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4">API Configuration</h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">API Endpoint</p>
                <p className="text-sm text-gray-900 font-mono bg-gray-50 p-2 rounded mt-1">
                  {typeof window !== "undefined" 
                    ? (process.env.NEXT_PUBLIC_KIMBALL_API_URL)
                    : "http://localhost:8000"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">API Documentation</p>
                <a href="http://3.135.214.254:8000/docs" target="_blank" rel="noopener noreferrer" className="block text-sm text-blue-600 hover:underline mt-1">
                  Backend API Docs →
                </a>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase">Authentication</p>
                <p className="text-sm text-gray-900 mt-1 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  API Key Configured
                </p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button onClick={() => router.push("/kimball/dashboard/pipeline")} className="w-full px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-left font-medium">
                + Create New Data Source
              </button>
              <button onClick={() => router.push("/kimball/dashboard/managePipelines")} className="w-full px-4 py-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-left font-medium">
                View All Pipelines
              </button>
              <button onClick={() => router.push("/test")} className="w-full px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors text-left font-medium">
                Check System Status
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
