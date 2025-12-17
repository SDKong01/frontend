/**
 * Types for Pivot Table Summary and Statistics
 * Based on dynamic metrics extraction from pivot data
 */

import { HierarchyNode, ColumnHierarchyNode } from './customPivotTable';

/**
 * Aggregation types for calculating metrics
 */
export enum AggregationType {
    SUM = 'SUM',
    AVERAGE = 'AVERAGE',
    MIN = 'MIN',
    MAX = 'MAX',
    COUNT = 'COUNT',
    MEDIAN = 'MEDIAN',
    DISTINCT_COUNT = 'DISTINCT_COUNT',
    PERCENT_CHANGE = 'PERCENT_CHANGE',
    VARIANCE = 'VARIANCE',
    STD_DEV = 'STD_DEV'
}

/**
 * Single metric value with metadata
 */
export interface MetricValue {
    value: number;
    formattedValue: string;
    label: string;
    type: AggregationType;
    changePercent?: number;
    trend?: 'up' | 'down' | 'stable';
    previousValue?: number;
    columnKey?: string;
}

/**
 * Column-level statistics
 */
export interface ColumnStatistics {
    columnKey: string;
    columnLabel: string;
    sum: number;
    average: number;
    min: number;
    max: number;
    count: number;
    distinctCount: number;
    median: number;
    variance: number;
    stdDev: number;
    nullCount: number;
    completeness: number; // Percentage of non-null values
    values: number[];
}

/**
 * Row-level statistics
 */
export interface RowStatistics {
    rowKey: string;
    rowLabel: string;
    sum: number;
    average: number;
    min: number;
    max: number;
    count: number;
    values: number[];
}

/**
 * Comparison metrics between two periods/columns
 */
export interface ComparisonMetric {
    label: string;
    currentValue: number;
    previousValue: number;
    absoluteChange: number;
    percentChange: number;
    trend: 'up' | 'down' | 'stable';
}

/**
 * Top N item (for ranking) with drill-down support
 */
export interface TopNItem {
    rank: number;
    label: string;
    value: number;
    formattedValue: string;
    percentOfTotal: number;
    rowKey?: string;
    columnKey?: string;
    
    // Drill-down properties
    hasChildren?: boolean;
    children?: TopNItem[];
    level?: number;
    parentKey?: string;
    hierarchyPath?: string[];
}

/**
 * Distribution data for charts
 */
export interface DistributionData {
    label: string;
    value: number;
    percentage: number;
    color?: string;
}

/**
 * Time series data point
 */
export interface TimeSeriesPoint {
    label: string;
    value: number;
    date?: Date;
    formattedDate?: string;
}

/**
 * Highlighted insight or finding
 */
export interface Insight {
    id: string;
    type: 'positive' | 'negative' | 'neutral' | 'warning';
    title: string;
    description: string;
    value?: number;
    formattedValue?: string;
    icon?: string;
    priority?: 'high' | 'medium' | 'low';
}

/**
 * Challenge or issue detected
 */
export interface Challenge {
    id: string;
    title: string;
    description: string;
    severity: 'critical' | 'warning' | 'info';
    impact?: string;
    recommendation?: string;
    affectedMetrics?: string[];
}

/**
 * Complete pivot table summary
 */
export interface PivotSummary {
    // Basic metrics
    grandTotal: number;
    overallAverage: number;
    rowCount: number;
    columnCount: number;
    
    // Column statistics
    columnStatistics: Record<string, ColumnStatistics>;
    
    // Row statistics
    rowStatistics: Record<string, RowStatistics>;
    
    // Key metrics (configurable)
    keyMetrics: MetricValue[];
    
    // Comparisons (if comparing periods/columns)
    comparisons: ComparisonMetric[];
    
    // Rankings
    topRows: TopNItem[];
    bottomRows: TopNItem[];
    topColumns: TopNItem[];
    
    // Distribution data
    rowDistribution: DistributionData[];
    columnDistribution: DistributionData[];
    
    // Time series (if temporal data)
    timeSeries?: TimeSeriesPoint[];
    
    // Insights and highlights
    insights: Insight[];
    
    // Challenges and issues
    challenges: Challenge[];
    
    // Metadata
    generatedAt: Date;
    dataRange?: {
        start: string;
        end: string;
    };
    
    // Dimension names for display
    rowDimensionName?: string;
    columnDimensionName?: string;
}

/**
 * Configuration for summary generation
 */
export interface SummaryConfig {
    // Which aggregations to calculate
    aggregations?: AggregationType[];
    
    // Number of items for Top N rankings
    topN?: number;
    
    // Threshold for identifying significant changes (percentage)
    significantChangeThreshold?: number;
    
    // Whether to compare first and last columns (for period comparison)
    enablePeriodComparison?: boolean;
    
    // Columns to use for comparison (if not first/last)
    comparisonColumns?: [string, string];
    
    // Whether to generate insights automatically
    generateInsights?: boolean;
    
    // Whether to detect challenges/issues
    detectChallenges?: boolean;
    
    // Custom thresholds for insights
    insightThresholds?: {
        highGrowth?: number;
        lowGrowth?: number;
        significantDrop?: number;
        significantIncrease?: number;
    };
    
    // Exclude certain metrics
    excludeMetrics?: string[];
    
    // Include only specific columns
    includeColumns?: string[];
    
    // Format options
    formatOptions?: {
        currency?: boolean;
        currencySymbol?: string;
        decimalPlaces?: number;
        useThousandsSeparator?: boolean;
    };
}

/**
 * Export data for reports
 */
export interface SummaryExportData {
    summary: PivotSummary;
    config: SummaryConfig;
    rawData?: {
        rows: HierarchyNode[];
        columns: ColumnHierarchyNode[];
    };
    exportedAt: Date;
    reportTitle?: string;
    reportPeriod?: string;
}

