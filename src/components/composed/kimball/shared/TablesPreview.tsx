"use client";

/**
 * TablesPreview Component
 * Shows source tables from previous stage that will be processed
 * Enterprise-grade UI for data pipeline visualization
 */

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Table, ChevronRight } from "lucide-react";

interface Table {
  name: string;
  schema: string;
  row_count?: number;
  columns?: number;
}

interface TablesPreviewProps {
  readonly title: string;
  readonly description: string;
  readonly tables: Table[];
  readonly sourceStage: string;
  readonly targetStage: string;
  readonly color?: "blue" | "purple" | "orange" | "green";
}

const colorStyles = {
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-900",
    badge: "bg-blue-100 text-blue-800",
    icon: "text-blue-600",
  },
  purple: {
    bg: "bg-purple-50",
    border: "border-purple-200",
    text: "text-purple-900",
    badge: "bg-purple-100 text-purple-800",
    icon: "text-purple-600",
  },
  orange: {
    bg: "bg-orange-50",
    border: "border-orange-200",
    text: "text-orange-900",
    badge: "bg-orange-100 text-orange-800",
    icon: "text-orange-600",
  },
  green: {
    bg: "bg-green-50",
    border: "border-green-200",
    text: "text-green-900",
    badge: "bg-green-100 text-green-800",
    icon: "text-green-600",
  },
};

export function TablesPreview({ title, description, tables, sourceStage, targetStage, color = "blue" }: TablesPreviewProps) {
  const styles = colorStyles[color];

  // Deduplicate tables by schema.name to prevent React key warnings
  const uniqueTables = React.useMemo(() => {
    const seen = new Set<string>();
    return tables.filter(table => {
      const key = `${table.schema}.${table.name}`;
      if (seen.has(key)) {
        console.warn(`[TablesPreview] Duplicate table detected: ${key} - filtering out`);
        return false;
      }
      seen.add(key);
      return true;
    });
  }, [tables]);

  return (
    <Card className={`${styles.border} border-2`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className={`w-5 h-5 ${styles.icon}`} />
          {title}
        </CardTitle>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Data Flow Indicator */}
        <div className={`flex items-center justify-center gap-4 p-4 ${styles.bg} rounded-lg`}>
          <div className="text-center">
            <Database className={`w-6 h-6 mx-auto mb-1 ${styles.icon}`} />
            <p className={`text-sm font-semibold ${styles.text}`}>{sourceStage}</p>
            <p className="text-xs text-gray-600">{uniqueTables.length} tables</p>
          </div>
          <ChevronRight className={`w-8 h-8 ${styles.icon}`} />
          <div className="text-center">
            <Database className={`w-6 h-6 mx-auto mb-1 ${styles.icon}`} />
            <p className={`text-sm font-semibold ${styles.text}`}>{targetStage}</p>
            <p className="text-xs text-gray-600">Transformed</p>
          </div>
        </div>

        {/* Tables Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {uniqueTables.map((table, idx) => (
            <div key={`${table.schema}.${table.name}-${idx}`} className="border rounded-lg p-3 bg-white hover:shadow-md transition-shadow">
              <div className="flex items-start gap-2">
                <Table className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-semibold text-gray-900 truncate">{table.name}</p>
                  <p className="text-xs text-gray-500">{table.schema}</p>
                  {(table.row_count !== undefined || table.columns !== undefined) && (
                    <div className="flex gap-2 mt-2">
                      {table.row_count !== undefined && <span className={`text-xs px-2 py-0.5 rounded ${styles.badge}`}>{table.row_count.toLocaleString()} rows</span>}
                      {table.columns !== undefined && <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700">{table.columns} cols</span>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {uniqueTables.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Database className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No tables found in {sourceStage}</p>
            <p className="text-xs mt-1">Execute previous stages first to load data</p>
          </div>
        )}

        {uniqueTables.length > 0 && uniqueTables.every(t => t.row_count === 0) && (
          <div className={`p-4 ${styles.bg} border ${styles.border} rounded-lg`}>
            <p className="text-sm font-semibold ${styles.text}">⚠️ Tables found but no row data</p>
            <p className="text-xs text-gray-600 mt-1">Execute Data Contracts in Acquire phase to load data from sources</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
