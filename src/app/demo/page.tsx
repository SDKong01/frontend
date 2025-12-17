"use client";

/**
 * Demo Page - Testing and Environment Management
 *
 * Provides quick access to demo/testing utilities:
 * - Reinitialize environment
 * - Drop medallion tables
 * - Reset for fresh demos
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FlaskConical, Trash2, RefreshCw, AlertTriangle, CheckCircle, Loader2, Database } from "lucide-react";
import { demoService } from "@/services/kimball/demo";
import { TopNavbar } from "@/components/composed/kimball/TopNavbar";
import { toast } from "@/hooks/use-toast";

export default function DemoPage() {
  const [isCleaningUp, setIsCleaningUp] = useState(false);
  const [isDroppingTables, setIsDroppingTables] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const handleReinitialize = async () => {
    if (
      !confirm(
        `⚠️ REINITIALIZE ENVIRONMENT?\n\n` +
          `This will:\n` +
          `- Drop ALL bronze/silver/gold tables\n` +
          `- Clear ALL metadata (pipelines, transformations)\n` +
          `- Reset environment to fresh state\n\n` +
          `This CANNOT be undone!\n\n` +
          `Continue?`
      )
    ) {
      return;
    }

    try {
      setIsCleaningUp(true);
      const result = await demoService.cleanupAll();
      setLastAction("reinitialize");

      toast({title: "Environment reinitialized!", 
        description: "All data cleared. Ready for fresh demo.",
        duration: 4000,
      });
    } catch (error) {
      console.error("[DEMO] ❌ Reinitialize failed:", error);
      toast({title: "Reinitialize failed",
        description: "Check console for details",
      });
    } finally {
      setIsCleaningUp(false);
    }
  };

  const handleDropTables = async () => {
    if (
      !confirm(
        `⚠️ DROP MEDALLION TABLES?\n\n` +
          `This will:\n` +
          `- Drop ALL bronze.* tables\n` +
          `- Drop ALL silver.* tables\n` +
          `- Drop ALL gold.* tables\n` +
          `- Preserve metadata (pipelines, data sources)\n\n` +
          `This CANNOT be undone!\n\n` +
          `Continue?`
      )
    ) {
      return;
    }

    try {
      setIsDroppingTables(true);
      const result = await demoService.dropMedallionTables();
      toast({title: "Medallion tables dropped!",
        description: "Bronze, Silver, and Gold tables removed",
        duration: 4000,
      });
    } catch (error) {
      console.error("[DEMO] ❌ Drop tables failed:", error);
      toast({title: "Drop tables failed",
        description: "Check console for details",
      });
    } finally {
      setIsDroppingTables(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <TopNavbar currentPage="demo" />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-100 rounded-lg">
              <FlaskConical className="w-8 h-8 text-orange-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Demo & Testing</h1>
              <p className="text-sm text-gray-600 mt-1">Environment management and testing utilities</p>
            </div>
          </div>

          {/* Warning Banner */}
          <Card className="border-2 border-orange-200 bg-orange-50">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-semibold text-orange-900">Caution: Destructive Operations</h3>
                  <p className="text-sm text-orange-700 mt-1">
                    These operations will permanently delete data from the backend server. Use only for testing and demos. Always confirm before proceeding.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Reinitialize Environment */}
            <Card className="border-2 hover:shadow-lg transition-all">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-red-100 rounded-lg">
                    <RefreshCw className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Reinitialize Environment</CardTitle>
                    <CardDescription className="text-xs mt-1">Complete reset of all data and metadata</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-gray-700 space-y-2">
                  <p className="font-semibold">This will:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Drop ALL bronze, silver, and gold tables</li>
                    <li>Clear ALL metadata (pipelines, transformations)</li>
                    <li>Clear ALL data sources</li>
                    <li>Reset environment to initial state</li>
                  </ul>
                  <div className="pt-2 px-3 py-2 bg-red-50 border border-red-200 rounded text-xs text-red-800 font-medium">⚠️ This is a complete reset. Cannot be undone.</div>
                </div>

                <Button variant="destructive" className="w-full h-11" onClick={handleReinitialize} disabled={isCleaningUp || isDroppingTables}>
                  {isCleaningUp ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Reinitializing...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Reinitialize Environment
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Drop Medallion Tables */}
            <Card className="border-2 hover:shadow-lg transition-all">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Database className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Drop Medallion Tables</CardTitle>
                    <CardDescription className="text-xs mt-1">Remove data tables only, preserve metadata</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-gray-700 space-y-2">
                  <p className="font-semibold">This will:</p>
                  <ul className="list-disc list-inside space-y-1 text-xs">
                    <li>Drop ALL bronze.* tables</li>
                    <li>Drop ALL silver.* tables</li>
                    <li>Drop ALL gold.* tables</li>
                    <li>Preserve metadata (pipelines, data sources)</li>
                  </ul>
                  <div className="pt-2 px-3 py-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-800 font-medium">⚠️ Data tables only. Metadata preserved.</div>
                </div>

                <Button variant="destructive" className="w-full h-11 bg-orange-600 hover:bg-orange-700" onClick={handleDropTables} disabled={isCleaningUp || isDroppingTables}>
                  {isDroppingTables ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Dropping Tables...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4 mr-2" />
                      Drop Medallion Tables
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Success Messages */}
          {lastAction === "reinitialize" && (
            <Card className="border-2 border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-green-900">Environment Reinitialized Successfully!</h3>
                    <p className="text-sm text-green-700 mt-2">The environment has been reset to initial state. You can now create new pipelines and load fresh data.</p>
                    <div className="mt-4 p-3 bg-white border border-green-200 rounded">
                      <p className="text-sm font-semibold mb-2">Next steps:</p>
                      <ol className="text-sm space-y-1 list-decimal list-inside text-green-800">
                        <li>Go to Administration → Create data sources</li>
                        <li>Go to Pipeline Studio → Create new pipeline</li>
                        <li>Follow the wizard flow: Acquire → Discover → Model → Deploy</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {lastAction === "drop" && (
            <Card className="border-2 border-green-200 bg-green-50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-green-900">Medallion Tables Dropped Successfully!</h3>
                    <p className="text-sm text-green-700 mt-2">All data tables have been removed. Metadata and pipelines are preserved.</p>
                    <div className="mt-4 p-3 bg-white border border-green-200 rounded">
                      <p className="text-sm font-semibold mb-2">Next steps:</p>
                      <ol className="text-sm space-y-1 list-decimal list-inside text-green-800">
                        <li>Use existing pipelines to reload data</li>
                        <li>Or create new pipeline in Pipeline Studio</li>
                        <li>Execute pipeline to recreate tables</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Testing Protocol */}
          <Card className="border-2">
            <CardHeader className="pb-4 border-b">
              <CardTitle className="text-lg">📋 Standard Testing Protocol</CardTitle>
              <CardDescription>Follow this protocol for consistent demo/testing</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Step 1: S3 Files (Always select these 2 files)</h3>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      <code className="bg-gray-100 px-2 py-1 rounded">dealer_regions.csv</code>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      <code className="bg-gray-100 px-2 py-1 rounded">vehicles.csv</code>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Step 2: PostgreSQL Query (Historical Sales)</h3>
                  <div className="bg-gray-900 p-4 rounded-lg">
                    <code className="text-green-400 text-sm font-mono">SELECT * FROM vehicles.daily_sales WHERE sales_date &lt; '2019-01-01'</code>
                  </div>
                  <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded">
                    <p className="text-xs text-blue-800 font-medium">
                      Contract: <code>transformation_name: "PostgreSQL - Daily Sales Historical"</code>
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      Target table: <code>daily_sales</code>
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Step 3: Time Dimension (Always generate)</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-600 mb-1">Start Date:</p>
                      <div className="bg-gray-100 px-3 py-2 rounded font-semibold">January 1, 2016</div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-1">End Date:</p>
                      <div className="bg-gray-100 px-3 py-2 rounded font-semibold">Today</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
