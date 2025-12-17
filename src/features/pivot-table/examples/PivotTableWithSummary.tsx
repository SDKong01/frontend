/**
 * Example: Pivot Table with Summary Dashboard
 * This demonstrates how to integrate the summary functionality with your existing pivot table
 * 
 * NOTE: These are simplified examples for demonstration.
 * In your actual implementation, pass all required props to CustomPivotTable.
 */

import React, { useState } from 'react';
import CustomPivotTable from '../components/CustomPivotTable';
import { PivotSummaryDashboard } from '../components/PivotSummaryDashboard';
import { QuickSummaryWidget } from '../components/QuickSummaryWidget';
import { usePivotData, usePivotSummary } from '../hooks';
import { SummaryConfig } from '@/types/monza/pivotSummary';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CustomPivotTableProps } from '@/types/monza/utils';
import { ExpandedFieldInfo } from '@/types/monza/dynamicXmlaService';

// Simplified props for examples - in production, use full CustomPivotTableProps
type PivotTableWithSummaryProps = CustomPivotTableProps;

/**
 * Example 1: Side-by-side layout (Summary beside table)
 */
export const PivotTableWithSideSummary: React.FC<PivotTableWithSummaryProps> = (props) => {
    const {
        data,
        selectedRows,
        selectedColumns,
        selectedValues,
        dynamicColumns = [],
        cubeInfo
    } = props;

    // Generate pivot data
    const pivotData = usePivotData({
        data,
        rows: selectedRows as ExpandedFieldInfo[],
        columns: selectedColumns as ExpandedFieldInfo[],
        values: selectedValues as ExpandedFieldInfo[],
        dynamicColumns,
        selectedRows,
        selectedColumns,
        cubeInfo
    });

    // Configure summary options
    const summaryConfig: SummaryConfig = {
        topN: 10,
        enablePeriodComparison: true,
        generateInsights: true,
        detectChallenges: true,
        significantChangeThreshold: 5
    };

    // Generate summary
    const summary = usePivotSummary({
        pivotData,
        config: summaryConfig,
        enabled: true
    });

    return (
        <div className="flex gap-6">
            {/* Main Pivot Table */}
            <div className="flex-1">
                <CustomPivotTable {...props} />
            </div>

            {/* Quick Summary Sidebar */}
            <div className="w-80">
                {summary && <QuickSummaryWidget summary={summary} />}
            </div>
        </div>
    );
};

/**
 * Example 2: Tab-based layout (Summary in separate tab)
 */
export const PivotTableWithTabSummary: React.FC<PivotTableWithSummaryProps> = (props) => {
    const {
        data,
        selectedRows,
        selectedColumns,
        selectedValues,
        dynamicColumns = [],
        cubeInfo
    } = props;

    // Generate pivot data
    const pivotData = usePivotData({
        data,
        rows: selectedRows as ExpandedFieldInfo[],
        columns: selectedColumns as ExpandedFieldInfo[],
        values: selectedValues as ExpandedFieldInfo[],
        dynamicColumns,
        selectedRows,
        selectedColumns,
        cubeInfo
    });

    // Generate summary
    const summary = usePivotSummary({
        pivotData,
        config: {
            topN: 15,
            enablePeriodComparison: true,
            generateInsights: true,
            detectChallenges: true
        },
        enabled: true
    });

    return (
        <Tabs defaultValue="table" className="w-full">
            <TabsList>
                <TabsTrigger value="table">Pivot Table</TabsTrigger>
                <TabsTrigger value="summary">Summary Dashboard</TabsTrigger>
            </TabsList>

            <TabsContent value="table">
                <CustomPivotTable {...props} />
            </TabsContent>

            <TabsContent value="summary">
                {summary && (
                    <PivotSummaryDashboard 
                        summary={summary}
                        showInsights={true}
                        showChallenges={true}
                        showTopN={true}
                        showComparisons={true}
                    />
                )}
            </TabsContent>
        </Tabs>
    );
};

/**
 * Example 3: Stacked layout (Summary above table)
 */
export const PivotTableWithTopSummary: React.FC<PivotTableWithSummaryProps> = (props) => {
    const {
        data,
        selectedRows,
        selectedColumns,
        selectedValues,
        dynamicColumns = [],
        cubeInfo
    } = props;

    const [showFullSummary, setShowFullSummary] = useState(false);

    // Generate pivot data
    const pivotData = usePivotData({
        data,
        rows: selectedRows as ExpandedFieldInfo[],
        columns: selectedColumns as ExpandedFieldInfo[],
        values: selectedValues as ExpandedFieldInfo[],
        dynamicColumns,
        selectedRows,
        selectedColumns,
        cubeInfo
    });

    // Generate summary
    const summary = usePivotSummary({
        pivotData,
        enabled: true
    });

    return (
        <div className="space-y-4">
            {/* Quick Summary Widget */}
            {summary && !showFullSummary && (
                <div>
                    <QuickSummaryWidget summary={summary} compact={false} />
                    <button
                        onClick={() => setShowFullSummary(true)}
                        className="mt-2 text-sm text-blue-600 hover:underline"
                    >
                        View Full Summary →
                    </button>
                </div>
            )}

            {/* Full Summary Dashboard */}
            {summary && showFullSummary && (
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Full Summary Dashboard</CardTitle>
                            <button
                                onClick={() => setShowFullSummary(false)}
                                className="text-sm text-blue-600 hover:underline"
                            >
                                ← Back to Quick Summary
                            </button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <PivotSummaryDashboard summary={summary} />
                    </CardContent>
                </Card>
            )}

            {/* Main Pivot Table */}
            <CustomPivotTable {...props} />
        </div>
    );
};

/**
 * Example 4: Collapsible summary
 */
export const PivotTableWithCollapsibleSummary: React.FC<PivotTableWithSummaryProps> = (props) => {
    const {
        data,
        selectedRows,
        selectedColumns,
        selectedValues,
        dynamicColumns = [],
        cubeInfo
    } = props;

    const [isExpanded, setIsExpanded] = useState(true);

    // Generate pivot data
    const pivotData = usePivotData({
        data,
        rows: selectedRows as ExpandedFieldInfo[],
        columns: selectedColumns as ExpandedFieldInfo[],
        values: selectedValues as ExpandedFieldInfo[],
        dynamicColumns,
        selectedRows,
        selectedColumns,
        cubeInfo
    });

    // Generate summary with custom configuration
    const summary = usePivotSummary({
        pivotData,
        config: {
            topN: 5,
            enablePeriodComparison: true,
            generateInsights: true,
            detectChallenges: true,
            insightThresholds: {
                highGrowth: 15,
                lowGrowth: 3,
                significantDrop: -15,
                significantIncrease: 25
            }
        },
        enabled: true
    });

    return (
        <div className="space-y-4">
            {/* Collapsible Summary */}
            <Card>
                <CardHeader 
                    className="cursor-pointer"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <div className="flex items-center justify-between">
                        <CardTitle>Summary Statistics</CardTitle>
                        <button className="text-sm text-gray-600">
                            {isExpanded ? 'Collapse ▲' : 'Expand ▼'}
                        </button>
                    </div>
                </CardHeader>
                {isExpanded && summary && (
                    <CardContent>
                        <QuickSummaryWidget summary={summary} compact={false} />
                    </CardContent>
                )}
            </Card>

            {/* Main Pivot Table */}
            <CustomPivotTable {...props} />
        </div>
    );
};

export default PivotTableWithSideSummary;

