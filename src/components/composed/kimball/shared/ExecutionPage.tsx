
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, CheckCircle, Loader2, Database } from "lucide-react";
import { PageLayout, InfoBanner, ActionCard } from "./PageLayout";

interface ExecutionPageProps {
  readonly title: string;
  readonly description: string;
  readonly stageName: string;
  readonly stageDescription: string;
  readonly isExecuting: boolean;
  readonly isSuccess: boolean;
  readonly successMessage: string;
  readonly onExecute: () => void;
  readonly disabled?: boolean;
  readonly infoColor?: "blue" | "green" | "purple" | "orange";
  readonly executionResults?: {
    successful_transformations: number | undefined;
    status?: string;
    message?: string;
    tables_created?: string[];
    rows_processed?: number;
    total_records_processed?: number;
    execution_time_ms?: number;
    total_execution_time?: number;
    transformations_executed?: number;
    table_details?: Array<{ name: string; row_count: number }>;
    execution_summary?: {
      tables_created: string[];
      rows_processed: number;
      transformations_executed: number;
    };
  }; // Optional execution results to display
}

export function ExecutionPage({
  title,
  description,
  stageName,
  stageDescription,
  isExecuting,
  isSuccess,
  successMessage,
  onExecute,
  disabled = false,
  infoColor = "blue",
  executionResults,
}: ExecutionPageProps) {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("");

  // Debug logging
  React.useEffect(() => {
    if (executionResults && isSuccess) {
    }
  }, [executionResults, isSuccess, stageName]);

  // Simulate execution progress
  useEffect(() => {
    if (!isExecuting) return;

    const steps = [
      { delay: 0, progress: 0, message: "Preparing execution..." },
      { delay: 200, progress: 15, message: "Loading transformations..." },
      { delay: 500, progress: 35, message: "Validating SQL sequences..." },
      { delay: 800, progress: 55, message: "Executing DROP statements..." },
      { delay: 1100, progress: 70, message: "Executing CREATE statements..." },
      { delay: 1400, progress: 85, message: "Executing INSERT statements..." },
      { delay: 1700, progress: 95, message: "Executing OPTIMIZE statements..." },
      { delay: 2000, progress: 100, message: "Execution complete!" },
    ];

    const timers: NodeJS.Timeout[] = [];

    for (const { delay, progress: prog, message } of steps) {
      const timer = setTimeout(() => {
        setProgress(prog);
        setCurrentStep(message);
      }, delay);
      timers.push(timer);
    }

    return () => {
      for (const timer of timers) {
        clearTimeout(timer);
      }
    };
  }, [isExecuting]);

  return (
    <PageLayout title={title} description={description}>
      <InfoBanner icon={Database} title={`Ready to Execute ${stageName}`} description={stageDescription} color={infoColor} />

      <ActionCard title="">
        <Button size="lg" className="w-full h-12" onClick={onExecute} disabled={isExecuting || disabled || isSuccess}>
          {isExecuting ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Executing {stageName}...
            </>
          ) : (
            <>
              <Play className="w-5 h-5 mr-2" />
              Execute {stageName} Transformations
            </>
          )}
        </Button>
      </ActionCard>

      {/* Execution Progress */}
      {isExecuting && (
        <Card className="border-2 border-blue-300 bg-blue-50">
          <CardContent className="pt-6">
            <div className="space-y-4">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-blue-900">{currentStep}</span>
                  <span className="font-mono text-blue-700">{progress}%</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-3 overflow-hidden">
                  <div className="bg-blue-600 h-full transition-all duration-300 ease-out rounded-full" style={{ width: `${progress}%` }} />
                </div>
              </div>

              {/* Execution Steps */}
              <div className="grid grid-cols-4 gap-2 text-xs">
                <div className={`p-2 rounded text-center ${progress >= 25 ? "bg-blue-600 text-white" : "bg-blue-200 text-blue-700"}`}>DROP</div>
                <div className={`p-2 rounded text-center ${progress >= 50 ? "bg-blue-600 text-white" : "bg-blue-200 text-blue-700"}`}>CREATE</div>
                <div className={`p-2 rounded text-center ${progress >= 75 ? "bg-blue-600 text-white" : "bg-blue-200 text-blue-700"}`}>INSERT</div>
                <div className={`p-2 rounded text-center ${progress >= 100 ? "bg-blue-600 text-white" : "bg-blue-200 text-blue-700"}`}>OPTIMIZE</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Success Message */}
      {isSuccess && (
        <Card className="bg-green-50 border-2 border-green-300">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-700" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-green-900">{stageName} Execution Complete!</h3>
                <p className="text-sm text-green-700 mt-2">{successMessage}</p>

                {/* Execution Summary - USES EXTRACTED table_details */}
                {executionResults && (
                  <div className="mt-4 grid grid-cols-4 gap-3">
                    <div className="p-3 bg-white border border-green-200 rounded-lg">
                      <p className="text-xs text-green-600">Tables Created</p>
                      <p className="font-mono font-bold text-2xl text-green-900">
                        {executionResults.table_details?.length || executionResults.tables_created?.length || executionResults.execution_summary?.tables_created?.length || 0}
                      </p>
                    </div>
                    <div className="p-3 bg-white border border-green-200 rounded-lg">
                      <p className="text-xs text-green-600">Rows Processed</p>
                      <p className="font-mono font-bold text-2xl text-green-900">
                        {(() => {
                          // Calculate total from table_details if available
                          if ((executionResults.table_details?.length ?? 0) > 0) {
                            const total = executionResults.table_details!.reduce((sum: number, t: any) => sum + (t.row_count || 0), 0);
                            return total.toLocaleString();
                          }
                          return (executionResults.total_records_processed || executionResults.rows_processed || executionResults.execution_summary?.rows_processed || 0).toLocaleString();
                        })()}
                      </p>
                    </div>
                    <div className="p-3 bg-white border border-green-200 rounded-lg">
                      <p className="text-xs text-green-600">Execution Time</p>
                      <p className="font-mono font-bold text-lg text-green-900">
                        {executionResults.total_execution_time
                          ? executionResults.total_execution_time.toFixed(2)
                          : executionResults.execution_time_ms
                          ? (executionResults.execution_time_ms / 1000).toFixed(2)
                          : "0.0"}
                        s
                      </p>
                    </div>
                    <div className="p-3 bg-white border border-green-200 rounded-lg">
                      <p className="text-xs text-green-600">Transformations</p>
                      <p className="font-mono font-bold text-lg text-green-900">{executionResults.transformations_executed || executionResults.successful_transformations || 0}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </PageLayout>
  );
}
