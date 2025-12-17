/**
 * Custom hook for generating dynamic pivot table summaries
 */

import { useMemo } from 'react';
import { PivotDataResult } from '@/types/monza/customPivotTable';
import { PivotSummary, SummaryConfig, MetricValue } from '@/types/monza/pivotSummary';
import {
    calculateColumnStatistics,
    calculateRowStatistics,
    calculateGrandTotal,
    calculateOverallAverage,
    getTopNItems,
    getTopNItemsHierarchical,
    getTopNColumnsHierarchical,
    getBottomNItems,
    calculateDistribution,
    calculateComparison,
    generateInsights,
    detectChallenges,
    createMetricValue,
    extractTimeSeries
} from '../utils/summaryCalculations';
import { AggregationType } from '@/types/monza/pivotSummary';

interface UsePivotSummaryProps {
    pivotData: PivotDataResult;
    config?: SummaryConfig;
    enabled?: boolean;
}

const defaultConfig: SummaryConfig = {
    aggregations: [
        AggregationType.SUM,
        AggregationType.AVERAGE,
        AggregationType.MIN,
        AggregationType.MAX,
        AggregationType.COUNT
    ],
    topN: 10,
    significantChangeThreshold: 5,
    enablePeriodComparison: true,
    generateInsights: true,
    detectChallenges: true,
    insightThresholds: {
        highGrowth: 10,
        lowGrowth: 5,
        significantDrop: -10,
        significantIncrease: 20
    },
    formatOptions: {
        currency: false,
        decimalPlaces: 2,
        useThousandsSeparator: true
    }
};

/**
 * Main hook for generating pivot table summary
 */
export const usePivotSummary = ({
    pivotData,
    config = {},
    enabled = true
}: UsePivotSummaryProps): PivotSummary | null => {
    
    const summary = useMemo((): PivotSummary | null => {
        if (!enabled || !pivotData || !pivotData.hierarchicalRows) {
            return null;
        }

        const mergedConfig = { ...defaultConfig, ...config };
        const { hierarchicalRows, hierarchicalColumns } = pivotData;

        // Filter out grand total columns (last column) and grand total rows
        const isGrandTotalLabel = (label: string | undefined): boolean => {
            if (!label) return false;
            const normalized = typeof label === 'string' ? label.toLowerCase().trim() : '';
            return normalized === 'grand total' || 
                   normalized === 'all dates' || 
                   normalized === 'total' ||
                   normalized.startsWith('grand total') ||
                   normalized.startsWith('all ');
        };

        // Filter hierarchical columns to exclude grand totals
        const filteredColumns = hierarchicalColumns?.filter(col => !isGrandTotalLabel(col.value)) || [];
        
        // Filter hierarchical rows to exclude grand totals
        const filteredRows: Record<string, any> = {};
        Object.entries(hierarchicalRows).forEach(([key, node]) => {
            if (!isGrandTotalLabel(node.value) && !isGrandTotalLabel(node.name)) {
                filteredRows[key] = node;
            }
        });

        // Basic counts (excluding grand totals)
        const rowCount = Object.keys(filteredRows).length;
        const columnCount = filteredColumns.length;

        // Calculate grand total (excluding grand total rows/columns)
        const grandTotal = calculateGrandTotal(filteredRows, true);

        // Calculate overall average (excluding grand total rows/columns)
        const overallAverage = calculateOverallAverage(filteredRows, true);

        // Calculate column statistics (excluding grand total columns)
        const columnStatistics: Record<string, any> = {};
        if (filteredColumns && filteredColumns.length > 0) {
            filteredColumns.forEach(column => {
                if (column.isLeaf) {
                    columnStatistics[column.key] = calculateColumnStatistics(
                        filteredRows,
                        column.key,
                        column.value,
                        true // exclude grand totals
                    );
                }
            });
        }

        // Calculate row statistics (excluding grand total rows)
        const rowStatistics: Record<string, any> = {};
        Object.entries(filteredRows).forEach(([key, node]) => {
            rowStatistics[key] = calculateRowStatistics(node, key, true); // exclude grand totals
        });

        // Create key metrics (excluding row/column counts)
        const keyMetrics: MetricValue[] = [];
        
        // Add grand total as a key metric
        keyMetrics.push(
            createMetricValue('Grand Total', grandTotal, AggregationType.SUM)
        );

        // Add overall average
        keyMetrics.push(
            createMetricValue('Average', overallAverage, AggregationType.AVERAGE)
        );

        // Calculate comparisons (if enabled and multiple columns exist)
        // Use filtered columns (excluding grand totals) - ONLY TOP LEVEL (level 0)
        const comparisons: any[] = [];
        if (mergedConfig.enablePeriodComparison && filteredColumns && filteredColumns.length >= 2) {
            // Only get top-level leaf columns (level 0), not drill-down children
            const topLevelLeafColumns = filteredColumns.filter(col => col.level === 0);
            if (mergedConfig.comparisonColumns) {
                // Use specified columns for comparison
                const [currentCol, previousCol] = mergedConfig.comparisonColumns;
                const currentColumn = topLevelLeafColumns.find(col => col.key === currentCol);
                const previousColumn = topLevelLeafColumns.find(col => col.key === previousCol);
                
                if (currentColumn && previousColumn) {
                    const comparison = calculateComparison(
                        filteredRows,
                        currentColumn.key,
                        previousColumn.key,
                        `${previousColumn.value} vs ${currentColumn.value}`,
                        true // exclude grand totals
                    );
                    comparisons.push(comparison);
                }
            } else if (topLevelLeafColumns.length >= 2) {
                // Compare last two top-level columns (most recent periods) - already filtered to exclude grand totals
                const currentColumn = topLevelLeafColumns[topLevelLeafColumns.length - 1];
                const previousColumn = topLevelLeafColumns[topLevelLeafColumns.length - 2];
                
                const comparison = calculateComparison(
                    filteredRows,
                    currentColumn.key,
                    previousColumn.key,
                    `${previousColumn.value} vs ${currentColumn.value}`,
                    true // exclude grand totals
                );
                comparisons.push(comparison);

                // Add comparison as key metrics
                keyMetrics.push(
                    createMetricValue(
                        currentColumn.value,
                        comparison.currentValue,
                        AggregationType.SUM,
                        comparison.previousValue
                    )
                );
            }
        }

        // Calculate rankings - Top N rows with hierarchical drill-down (excluding grand totals)
        // Use 50 as default to have enough data for user selection (10/20/50)
        const topRows = getTopNItemsHierarchical(filteredRows, 50);
        
        // Bottom rows - simple flat list
        const rowItems = Object.entries(filteredRows)
            .filter(([key]) => rowStatistics[key] && rowStatistics[key].sum > 0)
            .map(([key, node]) => ({
                key,
                label: node.name || node.value,
                value: rowStatistics[key].sum
            }));
        const bottomRows = getBottomNItems(rowItems, mergedConfig.topN);

        // Calculate rankings - Top N columns with hierarchical drill-down (excluding grand totals)
        let topColumns: any[] = [];
        if (filteredColumns && filteredColumns.length > 0) {
            topColumns = getTopNColumnsHierarchical(filteredColumns, filteredRows, 50);
        }

        // Calculate distributions (excluding grand totals)
        const rowDistribution = calculateDistribution(rowItems, 10);
        const columnDistribution = filteredColumns && filteredColumns.length > 0
            ? calculateDistribution(
                Object.values(columnStatistics)
                    .filter(stat => stat.sum > 0)
                    .map(stat => ({
                        key: stat.columnKey,
                        label: stat.columnLabel,
                        value: stat.sum
                    })),
                10
            )
            : [];

        // Extract time series (if columns represent time periods) - excluding grand totals
        const timeSeries = filteredColumns && filteredColumns.length > 0
            ? extractTimeSeries(filteredRows, filteredColumns.filter(col => col.isLeaf), true)
            : undefined;

        // Generate insights
        const insights = mergedConfig.generateInsights
            ? generateInsights(columnStatistics, comparisons, mergedConfig.insightThresholds || {})
            : [];

        // Detect challenges
        const challenges = mergedConfig.detectChallenges
            ? detectChallenges(columnStatistics, comparisons)
            : [];

        // Get dimension names for display
        let rowDimensionName = 'Rows';
        let columnDimensionName = 'Columns';
        
        // Try to get row dimension name from first filtered row
        const firstRowKey = Object.keys(filteredRows)[0];
        if (firstRowKey && filteredRows[firstRowKey]) {
            const firstRow = filteredRows[firstRowKey];
            rowDimensionName = firstRow.parentDimension || firstRow.field || 'Rows';
        }
        
        // Try to get column dimension name from first filtered column
        if (filteredColumns && filteredColumns.length > 0) {
            const firstCol = filteredColumns[0];
            columnDimensionName = firstCol.parentDimension || firstCol.field || 'Columns';
        }

        // Compile summary
        const pivotSummary: PivotSummary = {
            grandTotal,
            overallAverage,
            rowCount,
            columnCount,
            columnStatistics,
            rowStatistics,
            keyMetrics,
            comparisons,
            topRows,
            bottomRows,
            topColumns,
            rowDistribution,
            columnDistribution,
            timeSeries,
            insights,
            challenges,
            generatedAt: new Date(),
            rowDimensionName,
            columnDimensionName
        };

        return pivotSummary;
    }, [pivotData, config, enabled]);

    return summary;
};

/**
 * Hook to get quick stats (lightweight version)
 */
export const useQuickStats = (pivotData: PivotDataResult) => {
    return useMemo(() => {
        if (!pivotData || !pivotData.hierarchicalRows) {
            return null;
        }

        const { hierarchicalRows, hierarchicalColumns } = pivotData;
        
        // Filter out grand totals
        const isGrandTotalLabel = (label: string | undefined): boolean => {
            if (!label) return false;
            const normalized = label.toLowerCase().trim();
            return normalized === 'grand total' || 
                   normalized === 'all dates' || 
                   normalized === 'total' ||
                   normalized.startsWith('grand total') ||
                   normalized.startsWith('all ');
        };

        const filteredColumns = hierarchicalColumns?.filter(col => !isGrandTotalLabel(col.value)) || [];
        const filteredRows: Record<string, any> = {};
        Object.entries(hierarchicalRows).forEach(([key, node]) => {
            if (!isGrandTotalLabel(node.value) && !isGrandTotalLabel(node.name)) {
                filteredRows[key] = node;
            }
        });
        
        const grandTotal = calculateGrandTotal(filteredRows, true);
        const overallAverage = calculateOverallAverage(filteredRows, true);
        const rowCount = Object.keys(filteredRows).length;
        const columnCount = filteredColumns.length;

        return {
            grandTotal,
            overallAverage,
            rowCount,
            columnCount
        };
    }, [pivotData]);
};

/**
 * Hook to get column-specific statistics
 */
export const useColumnStats = (
    pivotData: PivotDataResult,
    columnKey: string
) => {
    return useMemo(() => {
        if (!pivotData || !pivotData.hierarchicalRows || !columnKey) {
            return null;
        }

        const { hierarchicalRows, hierarchicalColumns } = pivotData;
        const column = hierarchicalColumns?.find(col => col.key === columnKey);
        
        if (!column) {
            return null;
        }

        // Filter out grand total rows
        const isGrandTotalLabel = (label: string | undefined): boolean => {
            if (!label) return false;
            const normalized = label.toLowerCase().trim();
            return normalized === 'grand total' || 
                   normalized === 'all dates' || 
                   normalized === 'total' ||
                   normalized.startsWith('grand total') ||
                   normalized.startsWith('all ');
        };

        const filteredRows: Record<string, any> = {};
        Object.entries(hierarchicalRows).forEach(([key, node]) => {
            if (!isGrandTotalLabel(node.value) && !isGrandTotalLabel(node.name)) {
                filteredRows[key] = node;
            }
        });

        return calculateColumnStatistics(
            filteredRows,
            columnKey,
            column.value,
            true // exclude grand totals
        );
    }, [pivotData, columnKey]);
};

/**
 * Hook to get top N items dynamically
 */
export const useTopN = (
    pivotData: PivotDataResult,
    n: number = 10,
    type: 'rows' | 'columns' = 'rows'
) => {
    return useMemo(() => {
        if (!pivotData || !pivotData.hierarchicalRows) {
            return [];
        }

        const { hierarchicalRows, hierarchicalColumns } = pivotData;
        
        // Filter out grand totals
        const isGrandTotalLabel = (label: string | undefined): boolean => {
            if (!label) return false;
            const normalized = label.toLowerCase().trim();
            return normalized === 'grand total' || 
                   normalized === 'all dates' || 
                   normalized === 'total' ||
                   normalized.startsWith('grand total') ||
                   normalized.startsWith('all ');
        };

        const filteredColumns = hierarchicalColumns?.filter(col => !isGrandTotalLabel(col.value)) || [];
        const filteredRows: Record<string, any> = {};
        Object.entries(hierarchicalRows).forEach(([key, node]) => {
            if (!isGrandTotalLabel(node.value) && !isGrandTotalLabel(node.name)) {
                filteredRows[key] = node;
            }
        });

        if (type === 'rows') {
            const rowStatistics: Record<string, any> = {};
            Object.entries(filteredRows).forEach(([key, node]) => {
                rowStatistics[key] = calculateRowStatistics(node, key, true);
            });

            const rowItems = Object.entries(filteredRows)
                .filter(([key]) => rowStatistics[key] && rowStatistics[key].sum > 0)
                .map(([key, node]) => ({
                    key,
                    label: node.name || node.value,
                    value: rowStatistics[key].sum
                }));

            return getTopNItems(rowItems, n); // Percentage based on all row items
        } else {
            if (!filteredColumns || filteredColumns.length === 0) {
                return [];
            }

            const columnStats = filteredColumns
                .filter(col => col.isLeaf)
                .map(column => {
                    const stats = calculateColumnStatistics(
                        filteredRows,
                        column.key,
                        column.value,
                        true // exclude grand totals
                    );
                    return {
                        key: column.key,
                        label: column.value,
                        value: stats.sum
                    };
                })
                .filter(stat => stat.value > 0);

            return getTopNItems(columnStats, n); // Percentage based on all column items
        }
    }, [pivotData, n, type]);
};

export default usePivotSummary;

