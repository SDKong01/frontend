"use client";

import React from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "../../ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/tabs";
import { Loader2, AlertCircle, Eye, Database, TrendingUp, BarChart3, Hash, Type, Maximize2, Server } from "lucide-react";
import { DataPreviewTable } from "@/components/ui/data-preview-table";
import { useColumnPreview } from "@/hooks/monza/use-column-preview";

export interface DimensionPreviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
  tableName: string;
  columnName: string;
  schema?: string;
  title?: string;
  description?: string;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

/**
 * Enhanced Dialog component for previewing dimension/measure column data
 * Features:
 * - Advanced TanStack Table with sorting, filtering, pagination, row selection
 * - Tabbed interface for data, analytics, and insights
 * - Fullscreen support with responsive design
 * - Smart OLAP recommendations based on data characteristics
 * - Export functionality for data analysis
 * - Real-time data quality assessment
 * - Multi-database architecture insights
 * - Performance optimization recommendations
 */
export function DimensionPreviewDialog({
  isOpen,
  onClose,
  tableName,
  columnName,
  schema = "default",
  title,
  description,
  isFullscreen = false,
  onToggleFullscreen,
}: Readonly<DimensionPreviewDialogProps>) {
  const { previewData, isLoading, error, fetchPreview, clearPreview } = useColumnPreview();
  const [activeTab, setActiveTab] = React.useState("data");

  // Fetch preview data when dialog opens
  React.useEffect(() => {
    if (isOpen && tableName && columnName) {
      fetchPreview(tableName, columnName, { schema });
    } else if (!isOpen) {
      clearPreview();
    }
  }, [isOpen, tableName, columnName, schema, fetchPreview, clearPreview]);

  const dialogTitle = title || `Preview: ${columnName}`;
  const dialogDescription = description || `Data preview for column "${columnName}" from table "${tableName}"`;

  // Enhanced analytics
  const analytics = React.useMemo(() => {
    if (!previewData?.tableData || previewData.tableData.length === 0) return null;

    const columnData = previewData.tableData.map(row => row[columnName]).filter(val => val !== null && val !== undefined);
    const uniqueValues = Array.from(new Set(columnData));
    const dataType = columnData.length > 0 ? typeof columnData[0] : "unknown";

    // Advanced statistics with proper typing
    const stats: {
      totalRows: number;
      uniqueValues: number;
      nullCount: number;
      dataType: string;
      completeness: number;
      cardinality: string;
      distinctRatio: number;
      min?: number;
      max?: number;
      mean?: number;
      median?: number;
    } = {
      totalRows: previewData.tableData.length,
      uniqueValues: uniqueValues.length,
      nullCount: previewData.tableData.length - columnData.length,
      dataType,
      completeness: (columnData.length / previewData.tableData.length) * 100,
      cardinality: previewData.statistics?.cardinality || "unknown",
      distinctRatio: uniqueValues.length / Math.max(columnData.length, 1),
    };

    // Data distribution for numeric data
    if (dataType === "number" && columnData.length > 0) {
      const numericData = columnData
        .map(Number)
        .filter(n => !isNaN(n))
        .sort((a, b) => a - b);
      if (numericData.length > 0) {
        stats.min = numericData[0];
        stats.max = numericData[numericData.length - 1];
        stats.mean = numericData.reduce((a, b) => a + b, 0) / numericData.length;
        stats.median = numericData[Math.floor(numericData.length / 2)];
      }
    }

    return stats;
  }, [previewData, columnName]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className={`${
          isFullscreen ? "!max-w-none !max-h-none !w-screen !h-screen !rounded-none !m-0 !p-6 !fixed !inset-0 !left-0 !top-0 !transform-none" : "max-w-7xl max-h-[90vh]"
        } overflow-hidden flex flex-col`}
      >
        <DialogHeader className="pb-4 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Eye className="w-5 h-5 text-blue-600" />
              <DialogTitle className="text-xl">{dialogTitle}</DialogTitle>
            </div>
            <div className="flex items-center space-x-2">
              {onToggleFullscreen && (
                <Button variant="outline" size="sm" onClick={onToggleFullscreen}>
                  <Maximize2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
          <DialogDescription className="text-base">{dialogDescription}</DialogDescription>
        </DialogHeader>

        {/* Enhanced Content Area with Tabs and Scroll */}
        <div className="flex-1 overflow-hidden">
          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
                <h3 className="text-lg font-medium mb-2">Loading Column Data...</h3>
                <p className="text-gray-600">
                  Fetching data from {tableName}.{columnName}
                </p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="text-center max-w-md">
                <AlertCircle className="w-8 h-8 mx-auto mb-4 text-red-500" />
                <h3 className="text-lg font-medium mb-2 text-red-700">Failed to Load Data</h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <Button onClick={() => fetchPreview(tableName, columnName, { schema })} variant="outline">
                  Try Again
                </Button>
              </div>
            </div>
          )}

          {/* Enhanced Success State with Tabbed Interface */}
          {previewData && !isLoading && !error && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
              <TabsList className="grid w-full grid-cols-3 flex-shrink-0">
                <TabsTrigger value="data" className="flex items-center space-x-1">
                  <Database className="w-4 h-4" />
                  <span>Data</span>
                </TabsTrigger>
                <TabsTrigger value="analytics" className="flex items-center space-x-1">
                  <BarChart3 className="w-4 h-4" />
                  <span>Analytics</span>
                </TabsTrigger>
                <TabsTrigger value="recommendations" className="flex items-center space-x-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>Insights</span>
                </TabsTrigger>
              </TabsList>

              {/* Data Tab */}
              <TabsContent value="data" className="flex-1 overflow-hidden mt-4 pb-4">
                <div className="h-full flex flex-col">
                  {/* Enhanced Data Table with proper height management */}
                  <div className="flex-1 min-h-0">
                    <DataPreviewTable data={previewData.tableData} columnName={columnName} tableName={tableName} maxHeight={isFullscreen ? "calc(100vh - 150px)" : "calc(90vh - 450px)"} />
                  </div>
                </div>
              </TabsContent>

              {/* Analytics Tab */}
              <TabsContent value="analytics" className="flex-1 overflow-hidden mt-4">
                <ScrollArea className="h-full">
                  <div className="space-y-6 pr-4">
                    {/* Data Quality Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                      <div className="flex items-center space-x-3">
                        <Database className="w-5 h-5 text-blue-600" />
                        <div>
                          <div className="text-sm font-medium text-blue-900">Data Quality</div>
                          <div className="text-xs text-blue-700">{analytics ? `${analytics.completeness.toFixed(1)}% complete` : "Calculating..."}</div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Hash className="w-5 h-5 text-green-600" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">Cardinality</div>
                          <Badge variant={previewData.statistics?.cardinality === "low" ? "default" : previewData.statistics?.cardinality === "medium" ? "secondary" : "destructive"}>
                            {previewData.statistics?.cardinality?.toUpperCase() || "UNKNOWN"}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Type className="w-5 h-5 text-purple-600" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">Data Type</div>
                          <div className="text-xs text-gray-600 capitalize">{analytics?.dataType || "unknown"}</div>
                        </div>
                      </div>
                    </div>

                    {analytics && (
                      <>
                        {/* Comprehensive Statistics Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="p-4 bg-blue-50 rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                              <Database className="w-4 h-4 text-blue-600" />
                              <span className="text-sm font-medium text-blue-900">Total Rows</span>
                            </div>
                            <div className="text-2xl font-bold text-blue-900">{analytics.totalRows.toLocaleString()}</div>
                          </div>

                          <div className="p-4 bg-green-50 rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                              <Hash className="w-4 h-4 text-green-600" />
                              <span className="text-sm font-medium text-green-900">Unique Values</span>
                            </div>
                            <div className="text-2xl font-bold text-green-900">{analytics.uniqueValues.toLocaleString()}</div>
                          </div>

                          <div className="p-4 bg-orange-50 rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                              <AlertCircle className="w-4 h-4 text-orange-600" />
                              <span className="text-sm font-medium text-orange-900">Null Values</span>
                            </div>
                            <div className="text-2xl font-bold text-orange-900">{analytics.nullCount.toLocaleString()}</div>
                          </div>

                          <div className="p-4 bg-purple-50 rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                              <TrendingUp className="w-4 h-4 text-purple-600" />
                              <span className="text-sm font-medium text-purple-900">Completeness</span>
                            </div>
                            <div className="text-2xl font-bold text-purple-900">{analytics.completeness.toFixed(1)}%</div>
                          </div>
                        </div>

                        {/* Data Distribution for Numbers */}
                        {analytics.dataType === "number" && analytics.min !== undefined && (
                          <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Numeric Distribution</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div className="text-center">
                                <div className="text-sm text-gray-600">Minimum</div>
                                <div className="text-xl font-bold text-blue-900">{analytics.min?.toLocaleString() || "N/A"}</div>
                              </div>
                              <div className="text-center">
                                <div className="text-sm text-gray-600">Maximum</div>
                                <div className="text-xl font-bold text-blue-900">{analytics.max?.toLocaleString() || "N/A"}</div>
                              </div>
                              <div className="text-center">
                                <div className="text-sm text-gray-600">Mean</div>
                                <div className="text-xl font-bold text-blue-900">{analytics.mean?.toFixed(2) || "N/A"}</div>
                              </div>
                              <div className="text-center">
                                <div className="text-sm text-gray-600">Median</div>
                                <div className="text-xl font-bold text-blue-900">{analytics.median?.toLocaleString() || "N/A"}</div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Cardinality Analysis */}
                        <div className="p-6 bg-gray-50 rounded-lg">
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cardinality Analysis</h3>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Distinct Ratio:</span>
                              <span className="font-medium">{(analytics.distinctRatio * 100).toFixed(2)}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Uniqueness:</span>
                              <Badge variant={analytics.distinctRatio > 0.95 ? "destructive" : analytics.distinctRatio > 0.5 ? "secondary" : "default"}>
                                {analytics.distinctRatio > 0.95 ? "Very High" : analytics.distinctRatio > 0.5 ? "High" : analytics.distinctRatio > 0.1 ? "Medium" : "Low"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* Recommendations Tab */}
              <TabsContent value="recommendations" className="flex-1 overflow-hidden mt-4">
                <ScrollArea className="h-full">
                  <div className="space-y-6 pr-4">
                    {/* OLAP Cube Recommendations */}
                    <div className="p-6 bg-green-50 rounded-lg">
                      <h3 className="text-lg font-semibold text-green-900 mb-4">💡 OLAP Cube Recommendations</h3>
                      <div className="space-y-3 text-sm text-green-800">
                        {previewData.statistics?.cardinality === "low" && (
                          <div className="flex items-start space-x-2">
                            <Badge variant="default" className="mt-0.5">
                              Dimension
                            </Badge>
                            <p>
                              <strong>Excellent for Dimension:</strong> Low cardinality makes this ideal for grouping, filtering, and drill-down operations.
                            </p>
                          </div>
                        )}
                        {previewData.statistics?.cardinality === "medium" && (
                          <div className="flex items-start space-x-2">
                            <Badge variant="secondary" className="mt-0.5">
                              Caution
                            </Badge>
                            <p>
                              <strong>Medium Cardinality:</strong> Can be used as dimension but may impact performance with large datasets. Consider creating hierarchies or groupings.
                            </p>
                          </div>
                        )}
                        {previewData.statistics?.cardinality === "high" && analytics?.dataType === "number" && (
                          <div className="flex items-start space-x-2">
                            <Badge variant="destructive" className="mt-0.5">
                              Measure
                            </Badge>
                            <p>
                              <strong>Perfect for Measure:</strong> High cardinality numeric data is ideal for aggregations (SUM, AVG, COUNT, etc.).
                            </p>
                          </div>
                        )}
                        {previewData.statistics?.cardinality === "high" && analytics?.dataType !== "number" && (
                          <div className="flex items-start space-x-2">
                            <Badge variant="outline" className="mt-0.5">
                              Consider
                            </Badge>
                            <p>
                              <strong>High Cardinality Text:</strong> Consider using as measure with COUNT aggregation or creating derived dimensions with groupings.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Data Quality Issues */}
                    {analytics && analytics.nullCount > 0 && (
                      <div className="p-6 bg-orange-50 rounded-lg">
                        <h3 className="text-lg font-semibold text-orange-900 mb-4">⚠️ Data Quality Issues</h3>
                        <div className="space-y-3 text-sm text-orange-800">
                          <div className="flex items-start space-x-2">
                            <AlertCircle className="w-4 h-4 mt-0.5" />
                            <p>
                              <strong>Null Values Found:</strong> {analytics.nullCount.toLocaleString()} ({((analytics.nullCount / analytics.totalRows) * 100).toFixed(1)}%) null values detected.
                              Consider data cleaning or default value strategies.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Database Connection Architecture */}
                    <div className="p-6 bg-blue-50 rounded-lg">
                      <h3 className="text-lg font-semibold text-blue-900 mb-4">🏗️ Multi-Database Architecture</h3>
                      <div className="space-y-3 text-sm text-blue-800">
                        <div className="flex items-start space-x-2">
                          <Database className="w-4 h-4 mt-0.5 text-blue-600" />
                          <p>
                            <strong>ClickHouse:</strong> Optimized for OLAP queries and large-scale analytics. Your cube data will be stored here for fast aggregations.
                          </p>
                        </div>
                        <div className="flex items-start space-x-2">
                          <Server className="w-4 h-4 mt-0.5 text-blue-600" />
                          <p>
                            <strong>XML Cubes:</strong> Connected with ClickHouse for seamless data flow and cube structure definitions.
                          </p>
                        </div>
                        <div className="flex items-start space-x-2">
                          <Database className="w-4 h-4 mt-0.5 text-blue-600" />
                          <p>
                            <strong>Turso Database:</strong> Used for storing report metadata, catalog information, and user-generated reports in Report Studio.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Performance Optimization */}
                    <div className="p-6 bg-purple-50 rounded-lg">
                      <h3 className="text-lg font-semibold text-purple-900 mb-4">🚀 Performance Optimization</h3>
                      <div className="space-y-3 text-sm text-purple-800">
                        {analytics && analytics.distinctRatio < 0.1 && (
                          <div className="flex items-start space-x-2">
                            <TrendingUp className="w-4 h-4 mt-0.5" />
                            <p>
                              <strong>Excellent for Indexing:</strong> Low distinct ratio makes this column ideal for bitmap indexes and fast lookups.
                            </p>
                          </div>
                        )}
                        {analytics?.dataType === "number" && (
                          <div className="flex items-start space-x-2">
                            <BarChart3 className="w-4 h-4 mt-0.5" />
                            <p>
                              <strong>Numeric Aggregation:</strong> Numeric columns can leverage ClickHouse's advanced aggregation functions for optimal performance.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          )}
        </div>

        {/* Enhanced Footer */}
        <DialogFooter className="flex-shrink-0 border-t pt-4">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center space-x-2">
              {analytics && (
                <>
                  <Badge variant="outline" className="text-xs">
                    {analytics.totalRows.toLocaleString()} rows
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {analytics.dataType} type
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {analytics.completeness.toFixed(1)}% complete
                  </Badge>
                </>
              )}
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
