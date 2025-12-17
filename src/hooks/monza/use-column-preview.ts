"use client";

import { useState, useCallback } from "react";

export interface ColumnPreviewData {
  tableName: string;
  columnName: string;
  schema: string;
  tableData: any[];
  statistics: {
    totalRows: number;
    previewRows: number;
    uniqueValues: number;
    nullCount: number;
    dataType: string;
    sampleValues: any[];
    cardinality: "low" | "medium" | "high";
  };
  query: string;
}

export interface UseColumnPreviewReturn {
  previewData: ColumnPreviewData | null;
  isLoading: boolean;
  error: string | null;
  fetchPreview: (
    tableName: string,
    columnName: string,
    options?: {
      schema?: string;
      limit?: number;
      host?: string;
      port?: number;
    }
  ) => Promise<void>;
  clearPreview: () => void;
}

/**
 * Hook for fetching and managing column preview data
 */
export function useColumnPreview(): UseColumnPreviewReturn {
  const [previewData, setPreviewData] = useState<ColumnPreviewData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPreview = useCallback(
    async (
      tableName: string,
      columnName: string,
      options: {
        schema?: string;
        limit?: number;
        host?: string;
        port?: number;
      } = {}
    ) => {
      setIsLoading(true);
      setError(null);
      setPreviewData(null);

      try {
        console.log(`🔍 Fetching preview for ${tableName}.${columnName}`);

        const response = await fetch("/api/clickhouse/column-preview", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tableName,
            columnName,
            schema: options.schema || "default",
            limit: options.limit || 1000,
            host: options.host,
            port: options.port,
          }),
        });

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.error || "Failed to fetch column preview");
        }

        setPreviewData(result.data);
        console.log(`✅ Column preview loaded:`, result.data.statistics);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Unknown error";
        setError(errorMessage);
        console.error("❌ Column preview error:", errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const clearPreview = useCallback(() => {
    setPreviewData(null);
    setError(null);
  }, []);

  return {
    previewData,
    isLoading,
    error,
    fetchPreview,
    clearPreview,
  };
}
