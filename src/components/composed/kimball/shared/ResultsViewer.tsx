"use client";

/**
 * ResultsViewer Component
 * Shows execution results including created tables, rows processed, and metrics
 * Enterprise-grade results display for data pipeline execution
 */

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Table, Database, Clock, Activity } from "lucide-react";

interface ExecutionResult {
  status: string;
  message?: string;
  tables_created?: string[];
  rows_processed?: number;
  total_records_processed?: number;
  execution_time_ms?: number;
  total_execution_time?: number;
  transformations_executed?: number;
  successful_transformations?: number;
  stages_executed?: number;
  table_details?: Array<{ name: string; row_count: number }>;
  execution_summary?: {
    tables_created: string[];
    rows_processed: number;
    transformations_executed: number;
    stages_executed: number;
  };
}

interface ResultsViewerProps {
  results: ExecutionResult;
  stageName: string;
  successMessage: string;
}

export function ResultsViewer({ results, stageName, successMessage }: ResultsViewerProps) {

  // Extract data from results - PRIORITIZE table_details (our extracted data!)
  const tables = results.table_details?.map(t => t.name) || results.tables_created || results.execution_summary?.tables_created || [];
  const rowsProcessed = (() => {
    if (results.table_details && results.table_details.length > 0) {
      return results.table_details.reduce((sum, t) => sum + (t.row_count || 0), 0);
    }
    return results.total_records_processed || results.rows_processed || results.execution_summary?.rows_processed || 0;
  })();
  const executionTime = results.total_execution_time ? results.total_execution_time.toFixed(2) : results.execution_time_ms ? (results.execution_time_ms / 1000).toFixed(2) : "0.0";
  const transformationsExecuted = results.transformations_executed || results.successful_transformations || results.execution_summary?.transformations_executed || 0;

  return (
    <Card className="bg-green-50 border-2 border-green-300">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-green-100 rounded-lg shrink-0">
            <CheckCircle className="w-8 h-8 text-green-700" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg text-green-900">{stageName} Execution Complete!</h3>
            <p className="text-sm text-green-700 mt-2">{successMessage}</p>

            {/* Execution Metrics */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-white border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Database className="w-4 h-4 text-green-600" />
                  <p className="text-xs text-green-600 font-medium">Tables Created</p>
                </div>
                <p className="font-mono font-bold text-2xl text-green-900">{tables.length}</p>
              </div>
              <div className="p-3 bg-white border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Activity className="w-4 h-4 text-green-600" />
                  <p className="text-xs text-green-600 font-medium">Rows Processed</p>
                </div>
                <p className="font-mono font-bold text-2xl text-green-900">{rowsProcessed.toLocaleString()}</p>
              </div>
              <div className="p-3 bg-white border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-green-600" />
                  <p className="text-xs text-green-600 font-medium">Execution Time</p>
                </div>
                <p className="font-mono font-bold text-2xl text-green-900">{executionTime}s</p>
              </div>
              <div className="p-3 bg-white border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <p className="text-xs text-green-600 font-medium">Transformations</p>
                </div>
                <p className="font-mono font-bold text-2xl text-green-900">{transformationsExecuted}</p>
              </div>
            </div>

            {/* Tables Created List */}
            {tables.length > 0 && (
              <div className="mt-4 p-4 bg-white border border-green-200 rounded-lg">
                <p className="text-sm font-semibold text-green-900 mb-3 flex items-center gap-2">
                  <Table className="w-4 h-4" />
                  Tables Created ({tables.length}):
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {tables.map((table: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-3 h-3 text-green-600 shrink-0" />
                      <span className="font-mono text-green-800 truncate">{table}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
