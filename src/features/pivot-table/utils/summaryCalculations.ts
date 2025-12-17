/**
 * Utility functions for calculating summary statistics from pivot table data
 */

import { HierarchyNode, ColumnHierarchyNode } from '@/types/monza/customPivotTable';
import {
    AggregationType,
    ColumnStatistics,
    RowStatistics,
    MetricValue,
    TopNItem,
    DistributionData,
    ComparisonMetric,
    Insight,
    Challenge,
    TimeSeriesPoint
} from '@/types/monza/pivotSummary';

/**
 * Check if a value represents a grand total
 */
const isGrandTotalLabel = (label: string | undefined): boolean => {
    if (!label) return false;
    const normalized = typeof label === 'string' ? label.toLowerCase().trim() : '';
    return normalized === 'grand total' || 
           normalized === 'all dates' || 
           normalized === 'total' ||
           normalized.startsWith('grand total') ||
           normalized.startsWith('all ');
};

/**
 * Extract all numeric values from a hierarchy node recursively
 * Excludes grand total rows/columns
 * Only extracts from leaf nodes (nodes without children) to avoid double counting
 */
export const extractValuesFromNode = (node: HierarchyNode | Record<string, HierarchyNode>, columnKey?: string, excludeGrandTotals: boolean = true): number[] => {
    const values: number[] = [];
    const visited = new WeakSet<object>();
    
    const processNode = (n: HierarchyNode) => {
        // Prevent infinite recursion from circular references
        if (visited.has(n)) {
            return;
        }
        visited.add(n);
        
        // Skip grand total rows
        if (excludeGrandTotals && isGrandTotalLabel(n.value)) {
            return;
        }
        
        // Only extract values from leaf nodes (nodes without children) to avoid double counting
        const hasChildren = n.children && Object.keys(n.children).length > 0;
        
        if (!hasChildren && n.totals) {
            // This is a leaf node, extract values
            if (columnKey) {
                const value = n.totals[columnKey];
                if (typeof value === 'number' && !isNaN(value)) {
                    values.push(value);
                } else if (typeof value === 'object' && 'value' in value && typeof value.value === 'number') {
                    values.push(value.value);
                }
            } else {
                // If no column key specified, get all values
                Object.entries(n.totals).forEach(([key, val]) => {
                    // Skip grand total columns when no specific column key
                    if (excludeGrandTotals && isGrandTotalLabel(key)) {
                        return;
                    }
                    
                    if (typeof val === 'number' && !isNaN(val)) {
                        values.push(val);
                    } else if (typeof val === 'object' && 'value' in val && typeof val.value === 'number') {
                        values.push(val.value);
                    }
                });
            }
        }
        
        // Recursively process children
        if (hasChildren) {
            Object.values(n.children).forEach(processNode);
        }
    };
    
    if ('value' in node && 'level' in node) {
        // Single node
        processNode(node as HierarchyNode);
    } else {
        // Dictionary of nodes
        Object.values(node).forEach(processNode);
    }
    
    return values;
};

/**
 * Calculate basic statistics from an array of numbers
 */
export const calculateBasicStats = (values: number[]) => {
    if (values.length === 0) {
        return {
            sum: 0,
            average: 0,
            min: 0,
            max: 0,
            count: 0,
            median: 0,
            variance: 0,
            stdDev: 0
        };
    }
    
    const sum = values.reduce((acc, val) => acc + val, 0);
    const average = sum / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const count = values.length;
    
    // Calculate median
    const sorted = [...values].sort((a, b) => a - b);
    const median = sorted.length % 2 === 0
        ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
        : sorted[Math.floor(sorted.length / 2)];
    
    // Calculate variance and standard deviation
    const variance = values.reduce((acc, val) => acc + Math.pow(val - average, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    return {
        sum,
        average,
        min,
        max,
        count,
        median,
        variance,
        stdDev
    };
};

/**
 * Calculate column statistics
 * Excludes grand total rows by default
 */
export const calculateColumnStatistics = (
    hierarchicalRows: Record<string, HierarchyNode>,
    columnKey: string,
    columnLabel: string,
    excludeGrandTotals: boolean = true
): ColumnStatistics => {
    // Skip grand total columns
    if (excludeGrandTotals && isGrandTotalLabel(columnLabel)) {
        return {
            columnKey,
            columnLabel,
            sum: 0,
            average: 0,
            min: 0,
            max: 0,
            count: 0,
            distinctCount: 0,
            median: 0,
            variance: 0,
            stdDev: 0,
            nullCount: 0,
            completeness: 0,
            values: []
        };
    }
    
    const values = extractValuesFromNode(hierarchicalRows, columnKey, excludeGrandTotals);
    const stats = calculateBasicStats(values);
    const distinctValues = new Set(values);
    
    return {
        columnKey,
        columnLabel,
        sum: stats.sum,
        average: stats.average,
        min: stats.min,
        max: stats.max,
        count: stats.count,
        distinctCount: distinctValues.size,
        median: stats.median,
        variance: stats.variance,
        stdDev: stats.stdDev,
        nullCount: 0, // Will be calculated if we track null values
        completeness: 100,
        values
    };
};

/**
 * Calculate row statistics
 * Excludes grand total rows by default
 */
export const calculateRowStatistics = (
    node: HierarchyNode,
    rowKey: string,
    excludeGrandTotals: boolean = true
): RowStatistics => {
    const rowLabel = node.name || node.value;
    
    // Skip grand total rows
    if (excludeGrandTotals && isGrandTotalLabel(rowLabel)) {
        return {
            rowKey,
            rowLabel,
            sum: 0,
            average: 0,
            min: 0,
            max: 0,
            count: 0,
            values: []
        };
    }
    
    const values: number[] = [];
    
    // Extract all values from this row's totals (excluding grand total columns)
    if (node.totals) {
        Object.entries(node.totals).forEach(([key, val]) => {
            // Skip grand total columns
            if (excludeGrandTotals && isGrandTotalLabel(key)) {
                return;
            }
            
            if (typeof val === 'number' && !isNaN(val)) {
                values.push(val);
            } else if (typeof val === 'object' && 'value' in val && typeof val.value === 'number') {
                values.push(val.value);
            }
        });
    }
    
    const stats = calculateBasicStats(values);
    
    return {
        rowKey,
        rowLabel,
        sum: stats.sum,
        average: stats.average,
        min: stats.min,
        max: stats.max,
        count: stats.count,
        values
    };
};

/**
 * Calculate grand total from all rows
 * Excludes grand total rows/columns by default
 */
export const calculateGrandTotal = (hierarchicalRows: Record<string, HierarchyNode>, excludeGrandTotals: boolean = true): number => {
    const allValues = extractValuesFromNode(hierarchicalRows, undefined, excludeGrandTotals);
    return allValues.reduce((acc, val) => acc + val, 0);
};

/**
 * Calculate overall average
 * Excludes grand total rows/columns by default
 */
export const calculateOverallAverage = (hierarchicalRows: Record<string, HierarchyNode>, excludeGrandTotals: boolean = true): number => {
    const allValues = extractValuesFromNode(hierarchicalRows, undefined, excludeGrandTotals);
    if (allValues.length === 0) return 0;
    return allValues.reduce((acc, val) => acc + val, 0) / allValues.length;
};

/**
 * Calculate node total from hierarchy node
 */
const calculateNodeTotal = (node: HierarchyNode): number => {
    if (!node.totals) return 0;
    
    return Object.entries(node.totals).reduce((sum, [key, val]) => {
        // Skip grand total columns
        if (isGrandTotalLabel(key)) return sum;
        
        if (typeof val === 'number' && !isNaN(val)) {
            return sum + val;
        } else if (typeof val === 'object' && 'value' in val && typeof val.value === 'number') {
            return sum + val.value;
        }
        return sum;
    }, 0);
};

/**
 * Calculate column total from column hierarchy node
 * Sums the column value across all row nodes (only leaf nodes to avoid double counting)
 * RECURSIVELY searches through ALL nested children levels
 */
const calculateColumnTotal = (
    hierarchicalRows: Record<string, HierarchyNode>,
    columnKey: string
): number => {
    let total = 0;
    
    // Recursive function to search for columnKey in nested children at ANY depth
    const findValueInTotals = (totalsObj: any, searchKey: string, visited: WeakSet<object> = new WeakSet()): number | null => {
        if (!totalsObj || typeof totalsObj !== 'object') return null;
        
        // Prevent infinite recursion from circular references
        if (visited.has(totalsObj)) {
            return null;
        }
        visited.add(totalsObj);
        
        // Method 1: Direct property match (e.g., totals["Cars"])
        if (searchKey in totalsObj) {
            const val = totalsObj[searchKey];
            if (typeof val === 'object' && val !== null && 'value' in val && typeof val.value === 'number') {
                return val.value;
            } else if (typeof val === 'number' && !isNaN(val)) {
                return val;
            }
        }
        
        // Method 2: Search through all nested objects recursively
        for (const val of Object.values(totalsObj)) {
            if (typeof val !== 'object' || val === null) continue;
            
            // Check if this object has matching key property
            if ('key' in val && val.key === searchKey) {
                if ('value' in val && typeof val.value === 'number') {
                    return val.value;
                }
            }
            
            // Recursively search in children with visited set
            if ('children' in val && val.children && typeof val.children === 'object') {
                const found = findValueInTotals(val.children, searchKey, visited);
                if (found !== null) return found;
            }
        }
        
        return null;
    };
    
    const visited = new WeakSet<object>();
    const extractFromNode = (node: HierarchyNode) => {
        // Prevent infinite recursion from circular references
        if (visited.has(node)) {
            return;
        }
        visited.add(node);
        
        // Skip grand total rows
        if (isGrandTotalLabel(node.value) || isGrandTotalLabel(node.name)) {
            return;
        }
        
        // Only extract from leaf nodes (nodes without children) to avoid double counting
        const hasChildren = node.children && Object.keys(node.children).length > 0;
        
        if (!hasChildren && node.totals) {
            const value = findValueInTotals(node.totals, columnKey);
            if (value !== null) {
                total += value;
            }
        }
        
        // Recursively process row children
        if (hasChildren) {
            Object.values(node.children).forEach(extractFromNode);
        }
    };
    
    Object.values(hierarchicalRows).forEach(extractFromNode);

    return total;
};

/**
 * Extract children recursively for row hierarchy
 * Percentages are calculated relative to siblings sum (always add up to 100%)
 */
const extractChildren = (
    children: Record<string, HierarchyNode>,
    parentTotal: number,
    parentPath: string[],
    level: number,
    visited: WeakSet<object> = new WeakSet()
): TopNItem[] => {
    const childrenArray = Object.entries(children)
        .filter(([, node]) => {
            // Skip grand totals and already visited nodes (circular references)
            return !isGrandTotalLabel(node.value) && !isGrandTotalLabel(node.name) && !visited.has(node);
        })
        .map(([key, node]) => {
            // Mark as visited to prevent circular references
            visited.add(node);
            
            const value = calculateNodeTotal(node);
            const hasChildren = node.children && Object.keys(node.children).length > 0;
            
            return {
                key,
                node,
                value,
                hasChildren,
                label: node.name || node.value
            };
        });
    
    // Calculate sum of all siblings for percentage (so they add up to 100%)
    const siblingsTotal = childrenArray.reduce((sum, child) => sum + child.value, 0);
    
    return childrenArray
        .sort((a, b) => b.value - a.value)
        .map((child, index) => {
            const childItem: TopNItem = {
                rank: index + 1,
                label: child.label,
                value: child.value,
                formattedValue: formatNumber(child.value),
                percentOfTotal: siblingsTotal > 0 ? (child.value / siblingsTotal) * 100 : 0, // Relative to siblings
                rowKey: child.key,
                hasChildren: child.hasChildren,
                level: level,
                parentKey: parentPath[parentPath.length - 1],
                hierarchyPath: [...parentPath, child.label]
            };
            
            // Recursively extract children
            if (child.hasChildren && child.node.children) {
                childItem.children = extractChildren(
                    child.node.children,
                    child.value,
                    childItem.hierarchyPath!,
                    level + 1,
                    visited // Pass visited set to prevent circular references
                );
            }
            
            return childItem;
        });
};

/**
 * Extract children recursively for column hierarchy - RECURSIVE VERSION
 * Children are found in the totals structure with their own keys
 */
const extractColumnChildren = (
    parentColumnKey: string,
    parentLabel: string,
    hierarchicalRows: Record<string, HierarchyNode>,
    parentTotal: number,
    parentPath: string[],
    level: number,
    visited: Set<string> = new Set()
): TopNItem[] => {
    // Prevent infinite recursion for column children
    if (visited.has(parentColumnKey)) {
        return [];
    }
    visited.add(parentColumnKey);
    const childrenData: Array<{name: string; value: number; key: string}> = [];
    
    // Get first non-grand-total row to search for children
    const sampleRow = Object.values(hierarchicalRows).find(r => 
        !isGrandTotalLabel(r.value) && !isGrandTotalLabel(r.name)
    );
    
    if (!sampleRow || !sampleRow.totals) {
        return [];
    }
    
    // DEEP SEARCH: Find children anywhere in the totals tree
    const findChildrenDeep = (obj: any, targetKey: string, visited: WeakSet<object> = new WeakSet()): Record<string, any> | null => {
        if (!obj || typeof obj !== 'object') return null;
        
        // Prevent infinite recursion from circular references
        if (visited.has(obj)) {
            return null;
        }
        visited.add(obj);

        // Check all properties
        for (const [propName, val] of Object.entries(obj)) {
            if (typeof val !== 'object' || val === null) continue;
            
            // Match by direct property name
            if (propName === targetKey && 'children' in val && val.children) {
                return val.children;
            }
            
            // Match by 'key' property
            if ('key' in val && val.key === targetKey) {
                if ('children' in val && val.children && Object.keys(val.children).length > 0) {
                    return val.children;
                } else {
                    return null;
                }
            }
            
            // Recurse deeper with visited set
            const found = findChildrenDeep(val, targetKey, visited);
            if (found) return found;
        }
        
        return null;
    };
    
    // Search for children in first row's totals
    const childrenObj = findChildrenDeep(sampleRow.totals, parentColumnKey);
    
    if (childrenObj) {
        for (const [childName, childData] of Object.entries(childrenObj)) {
            const childKey = childData?.key;
            const childNameValue = childData?.name || childName;
            
            if (childKey) {
                childrenData.push({
                    name: childNameValue,
                    value: 0,
                    key: childKey
                });
            }
        }
    }
    // Calculate total for each child
    const childrenWithTotals = childrenData.map(child => ({
        ...child,
        value: calculateColumnTotal(hierarchicalRows, child.key)
    }));
    // Calculate sum of ALL siblings (children at this level) for percentage calculation
    // This ensures percentages always add up to 100% at each level
    const siblingsTotal = childrenWithTotals.reduce((sum, child) => sum + child.value, 0);
    
    // Build TopNItem structure with recursive children
    return childrenWithTotals
        .filter(child => child.value > 0)
        .sort((a, b) => b.value - a.value)
        .map((child, index) => {
            // Only add parent prefix for first level children
            const displayLabel = level === 1 ? `${parentLabel} > ${child.name}` : child.name;
            
            // Calculate percentage out of siblings total (so they add up to 100%)
            const percentOfSiblings = siblingsTotal > 0 ? (child.value / siblingsTotal) * 100 : 0;
            
            const childItem: TopNItem = {
                rank: index + 1,
                label: displayLabel,
                value: child.value,
                formattedValue: formatNumber(child.value),
                percentOfTotal: percentOfSiblings, // Now relative to sum of siblings, not parent absolute total
                columnKey: child.key,
                hasChildren: false, // Will be updated below if children exist
                level: level,
                parentKey: parentPath[parentPath.length - 1],
                hierarchyPath: [...parentPath, child.name]
            };
            
            // Recursively extract grandchildren
            const grandchildren = extractColumnChildren(
                child.key,
                displayLabel,
                hierarchicalRows,
                child.value,
                childItem.hierarchyPath!,
                level + 1,
                visited // Pass visited set to prevent circular references
            );
            
            if (grandchildren.length > 0) {
                childItem.hasChildren = true;
                childItem.children = grandchildren;
            }
            
            return childItem;
        });
};

/**
 * Get top N items with hierarchical drill-down support (for rows)
 * Percentage is calculated out of the sum of ALL items (ensuring 100% total)
 */
export const getTopNItemsHierarchical = (
    hierarchicalData: Record<string, HierarchyNode>,
    n: number = 10
): TopNItem[] => {
    const result: TopNItem[] = [];
    
    // Get top-level items
    const topLevelItems = Object.entries(hierarchicalData)
        .filter(([, node]) => !isGrandTotalLabel(node.value) && !isGrandTotalLabel(node.name))
        .map(([key, node]) => ({
            key,
            label: node.name || node.value,
            value: calculateNodeTotal(node),
            hasChildren: node.children && Object.keys(node.children).length > 0,
            node: node
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, n);
    
    const total = topLevelItems.reduce((sum, item) => sum + item.value, 0);
    
    // Build hierarchical structure
    topLevelItems.forEach((item, index) => {
        const topNItem: TopNItem = {
            rank: index + 1,
            label: item.label,
            value: item.value,
            formattedValue: formatNumber(item.value),
            percentOfTotal: total > 0 ? (item.value / total) * 100 : 0,
            rowKey: item.key,
            hasChildren: item.hasChildren,
            level: 0,
            hierarchyPath: [item.label]
        };
        
        // Extract children if they exist
        if (item.hasChildren && item.node.children) {
            topNItem.children = extractChildren(
                item.node.children,
                item.value,
                [item.label],
                1
            );
        }
        
        result.push(topNItem);
    });
    
    return result;
};

/**
 * Get top N columns with hierarchical drill-down support
 * Percentage is calculated out of the sum of ALL column items (ensuring 100% total)
 */
export const getTopNColumnsHierarchical = (
    hierarchicalColumns: ColumnHierarchyNode[],
    hierarchicalRows: Record<string, HierarchyNode>,
    n: number = 10
): TopNItem[] => {
    const result: TopNItem[] = [];

    if (!hierarchicalColumns || hierarchicalColumns.length === 0) {
        return result;
    }
    
    // Filter out grand total columns - try both level 0 and without level filter
    const level0Columns = hierarchicalColumns.filter(col => col.level === 0);
    const nonGrandTotalColumns = hierarchicalColumns.filter(col => !isGrandTotalLabel(col.value));

    // Use whichever gives us results
    const columnsToProcess = level0Columns.length > 0 ? level0Columns : nonGrandTotalColumns;
    
    const topLevelItems = columnsToProcess
        .filter(col => !isGrandTotalLabel(col.value))
        .map(node => {
            const value = calculateColumnTotal(hierarchicalRows, node.key);
            
            // Check if this column has children by looking in the row totals structure
            // Children are stored in totals[columnKey].children
            let hasChildren = false;
            for (const row of Object.values(hierarchicalRows)) {
                if (row.totals) {
                    // Direct key match (e.g., totals["Cars"])
                    if (node.key in row.totals) {
                        const colVal = row.totals[node.key];
                        if (typeof colVal === 'object' && colVal !== null && 'children' in colVal && colVal.children) {
                            hasChildren = Object.keys(colVal.children as any).length > 0;
                            break;
                        }
                    }
                    
                    // Fallback: Search by key property
                    if (!hasChildren) {
                        for (const colVal of Object.values(row.totals)) {
                            if (typeof colVal === 'object' && colVal !== null && 'key' in colVal) {
                                if (colVal.key === node.key && 'children' in colVal && colVal.children) {
                                    hasChildren = Object.keys(colVal.children as any).length > 0;
                                    break;
                                }
                            }
                        }
                    }
                }
                if (hasChildren) break;
            }
            
            return {
                key: node.key,
                label: node.value,
                value: value,
                hasChildren: hasChildren
            };
        })
        .filter(item => {
            const keep = item.value > 0;
            return keep;
        })
        .sort((a, b) => b.value - a.value)
        .slice(0, n);
    
    const total = topLevelItems.reduce((sum, item) => sum + item.value, 0);
    // Build hierarchical structure
    topLevelItems.forEach((item, index) => {
        const topNItem: TopNItem = {
            rank: index + 1,
            label: item.label,
            value: item.value,
            formattedValue: formatNumber(item.value),
            percentOfTotal: total > 0 ? (item.value / total) * 100 : 0,
            columnKey: item.key,
            hasChildren: item.hasChildren,
            level: 0,
            hierarchyPath: [item.label]
        };
        
        // Extract children if they exist
        if (item.hasChildren) {
            const children = extractColumnChildren(
                item.key,
                item.label,
                hierarchicalRows,
                item.value,
                [item.label],
                1
            );
            if (children.length > 0) {
                topNItem.children = children;
            } else {
                topNItem.hasChildren = false;
            }
        }
        
        result.push(topNItem);
    });
    
    return result;
};

/**
 * Get top N items (rows or columns) by value - Simple version without hierarchy
 * Percentage is calculated out of the sum of ALL items (ensuring 100% total)
 */
export const getTopNItems = (
    items: Array<{ key: string; label: string; value: number }>,
    n: number = 10
): TopNItem[] => {
    const sorted = [...items].sort((a, b) => b.value - a.value);
    const topN = sorted.slice(0, n);
    // Calculate total from ALL items to ensure percentages add up to 100%
    const totalOfAllItems = items.reduce((sum, item) => sum + item.value, 0);
    
    return topN.map((item, index) => ({
        rank: index + 1,
        label: item.label,
        value: item.value,
        formattedValue: formatNumber(item.value),
        percentOfTotal: totalOfAllItems > 0 ? (item.value / totalOfAllItems) * 100 : 0,
        rowKey: item.key,
        hasChildren: false,
        level: 0
    }));
};

/**
 * Get bottom N items (rows or columns) by value
 * Percentage is calculated out of the sum of ALL items (ensuring 100% total)
 */
export const getBottomNItems = (
    items: Array<{ key: string; label: string; value: number }>,
    n: number = 10
): TopNItem[] => {
    const sorted = [...items].sort((a, b) => a.value - b.value);
    const bottomN = sorted.slice(0, n);
    // Calculate total from ALL items to ensure percentages add up to 100%
    const totalOfAllItems = items.reduce((sum, item) => sum + item.value, 0);
    
    return bottomN.map((item, index) => ({
        rank: index + 1,
        label: item.label,
        value: item.value,
        formattedValue: formatNumber(item.value),
        // Use total of all items in the list to calculate percentage
        percentOfTotal: totalOfAllItems > 0 ? (item.value / totalOfAllItems) * 100 : 0,
        rowKey: item.key
    }));
};

/**
 * Calculate distribution data for visualization
 * Ensures percentages add up to 100% across all items
 */
export const calculateDistribution = (
    items: Array<{ key: string; label: string; value: number }>,
    maxItems: number = 10
): DistributionData[] => {
    // Calculate total from ALL items
    const total = items.reduce((sum, item) => sum + item.value, 0);
    const sorted = [...items].sort((a, b) => b.value - a.value);
    const topItems = sorted.slice(0, maxItems);
    
    // Group remaining items as "Others" if there are more
    const distribution: DistributionData[] = topItems.map(item => ({
        label: item.label,
        value: item.value,
        // Calculate percentage based on total of ALL items
        percentage: total > 0 ? (item.value / total) * 100 : 0
    }));
    
    if (sorted.length > maxItems) {
        const othersValue = sorted.slice(maxItems).reduce((sum, item) => sum + item.value, 0);
        distribution.push({
            label: 'Others',
            value: othersValue,
            // Calculate percentage based on total of ALL items
            percentage: total > 0 ? (othersValue / total) * 100 : 0
        });
    }
    
    return distribution;
};

/**
 * Calculate comparison between two columns (e.g., This Week vs Last Week)
 * Excludes grand total rows by default
 */
export const calculateComparison = (
    hierarchicalRows: Record<string, HierarchyNode>,
    currentColumnKey: string,
    previousColumnKey: string,
    label: string,
    excludeGrandTotals: boolean = true
): ComparisonMetric => {
    const currentValues = extractValuesFromNode(hierarchicalRows, currentColumnKey, excludeGrandTotals);
    const previousValues = extractValuesFromNode(hierarchicalRows, previousColumnKey, excludeGrandTotals);
    
    const currentValue = currentValues.reduce((sum, val) => sum + val, 0);
    const previousValue = previousValues.reduce((sum, val) => sum + val, 0);
    
    const absoluteChange = currentValue - previousValue;
    const percentChange = previousValue !== 0 ? (absoluteChange / previousValue) * 100 : 0;
    
    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (Math.abs(percentChange) < 0.1) {
        trend = 'stable';
    } else if (percentChange > 0) {
        trend = 'up';
    } else {
        trend = 'down';
    }
    
    return {
        label,
        currentValue,
        previousValue,
        absoluteChange,
        percentChange,
        trend
    };
};

/**
 * Generate insights based on data analysis
 */
export const generateInsights = (
    columnStatistics: Record<string, ColumnStatistics>,
    comparisons: ComparisonMetric[],
    thresholds: {
        highGrowth?: number;
        lowGrowth?: number;
        significantDrop?: number;
        significantIncrease?: number;
    } = {}
): Insight[] => {
    const insights: Insight[] = [];
    const {
        highGrowth = 10,
        lowGrowth = 5,
        significantDrop = -10,
        significantIncrease = 20
    } = thresholds;
    
    // Analyze comparisons for growth insights
    comparisons.forEach((comparison, index) => {
        if (comparison.percentChange >= significantIncrease) {
            insights.push({
                id: `insight-growth-high-${index}`,
                type: 'positive',
                title: `Significant Period Growth: ${comparison.label}`,
                description: `Comparison ${comparison.label} increased by ${comparison.percentChange.toFixed(1)}% from ${formatNumber(comparison.previousValue)} to ${formatNumber(comparison.currentValue)}`,
                value: comparison.percentChange,
                formattedValue: `+${comparison.percentChange.toFixed(1)}%`,
                priority: 'high'
            });
        } else if (comparison.percentChange >= highGrowth) {
            insights.push({
                id: `insight-growth-${index}`,
                type: 'positive',
                title: `Period Increase: ${comparison.label}`,
                description: `Comparison ${comparison.label} grew by ${comparison.percentChange.toFixed(1)}% (from ${formatNumber(comparison.previousValue)} to ${formatNumber(comparison.currentValue)})`,
                value: comparison.percentChange,
                formattedValue: `+${comparison.percentChange.toFixed(1)}%`,
                priority: 'medium'
            });
        } else if (comparison.percentChange <= significantDrop) {
            insights.push({
                id: `insight-drop-${index}`,
                type: 'negative',
                title: `Significant Period Decline: ${comparison.label}`,
                description: `Comparison ${comparison.label} decreased by ${Math.abs(comparison.percentChange).toFixed(1)}% (from ${formatNumber(comparison.previousValue)} to ${formatNumber(comparison.currentValue)})`,
                value: comparison.percentChange,
                formattedValue: `${comparison.percentChange.toFixed(1)}%`,
                priority: 'high'
            });
        } else if (Math.abs(comparison.percentChange) < lowGrowth) {
            insights.push({
                id: `insight-stable-${index}`,
                type: 'neutral',
                title: `Stable Period: ${comparison.label}`,
                description: `Comparison ${comparison.label} remained relatively stable with ${Math.abs(comparison.percentChange).toFixed(1)}% change (${formatNumber(comparison.previousValue)} to ${formatNumber(comparison.currentValue)})`,
                value: comparison.percentChange,
                formattedValue: `${comparison.percentChange >= 0 ? '+' : ''}${comparison.percentChange.toFixed(1)}%`,
                priority: 'low'
            });
        }
    });
    
    // Analyze column statistics for outliers
    const columnStatsArray = Object.values(columnStatistics);
    if (columnStatsArray.length > 0) {
        const avgStdDev = columnStatsArray.reduce((sum, stat) => sum + stat.stdDev, 0) / columnStatsArray.length;
        const avgAverage = columnStatsArray.reduce((sum, stat) => sum + stat.average, 0) / columnStatsArray.length;
        
        columnStatsArray.forEach((stat) => {
            // High variability insight
            if (stat.stdDev > avgStdDev * 1.5) {
                insights.push({
                    id: `insight-variability-${stat.columnKey}`,
                    type: 'warning',
                    title: `High Variability in ${stat.columnLabel}`,
                    description: `${stat.columnLabel} shows high variability (σ=${stat.stdDev.toFixed(2)})`,
                    value: stat.stdDev,
                    priority: 'medium'
                });
            }
            
            // Significantly above average
            if (stat.average > avgAverage * 1.3) {
                insights.push({
                    id: `insight-above-avg-${stat.columnKey}`,
                    type: 'positive',
                    title: `${stat.columnLabel} Above Average`,
                    description: `${stat.columnLabel} average (${formatNumber(stat.average)}) is significantly higher than overall average`,
                    value: stat.average,
                    formattedValue: formatNumber(stat.average),
                    priority: 'low'
                });
            }
        });
    }
    
    return insights;
};

/**
 * Detect challenges and issues in the data
 */
export const detectChallenges = (
    columnStatistics: Record<string, ColumnStatistics>,
    comparisons: ComparisonMetric[]
): Challenge[] => {
    const challenges: Challenge[] = [];
    
    // Detect negative trends
    const negativeComparisons = comparisons.filter(c => c.percentChange < -5);
    if (negativeComparisons.length > 0) {
        negativeComparisons.forEach((comparison, index) => {
            challenges.push({
                id: `challenge-decline-${index}`,
                title: `Decline in ${comparison.label}`,
                description: `${comparison.label} decreased by ${Math.abs(comparison.percentChange).toFixed(1)}%, which could impact overall performance`,
                severity: Math.abs(comparison.percentChange) > 15 ? 'critical' : 'warning',
                impact: `Potential revenue/performance impact`,
                recommendation: `Investigate root causes and implement corrective actions`,
                affectedMetrics: [comparison.label]
            });
        });
    }
    
    // Detect low totals
    const columnStatsArray = Object.values(columnStatistics);
    if (columnStatsArray.length > 0) {
        const avgSum = columnStatsArray.reduce((sum, stat) => sum + stat.sum, 0) / columnStatsArray.length;
        
        columnStatsArray.forEach((stat) => {
            if (stat.sum < avgSum * 0.5 && stat.sum > 0) {
                challenges.push({
                    id: `challenge-low-performance-${stat.columnKey}`,
                    title: `Low Performance in ${stat.columnLabel}`,
                    description: `${stat.columnLabel} total (${formatNumber(stat.sum)}) is significantly below average`,
                    severity: 'warning',
                    impact: `Contributing less than expected to total performance`,
                    recommendation: `Review and optimize ${stat.columnLabel} performance`,
                    affectedMetrics: [stat.columnLabel]
                });
            }
        });
    }
    
    // Detect zero or null values
    columnStatsArray.forEach((stat) => {
        if (stat.min === 0 || stat.values.includes(0)) {
            const zeroCount = stat.values.filter(v => v === 0).length;
            if (zeroCount / stat.count > 0.2) {
                challenges.push({
                    id: `challenge-zeros-${stat.columnKey}`,
                    title: `High Number of Zero Values in ${stat.columnLabel}`,
                    description: `${((zeroCount / stat.count) * 100).toFixed(1)}% of values in ${stat.columnLabel} are zero`,
                    severity: 'info',
                    impact: `May indicate data quality issues or periods of inactivity`,
                    recommendation: `Verify data completeness and accuracy`
                });
            }
        }
    });
    
    return challenges;
};

/**
 * Format number for display
 */
export const formatNumber = (value: number, decimals: number = 2): string => {
    if (isNaN(value) || value === null || value === undefined) {
        return '0';
    }
    
    // Format with thousand separators and decimals
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    }).format(value);
};

/**
 * Create metric value object
 */
export const createMetricValue = (
    label: string,
    value: number,
    type: AggregationType,
    previousValue?: number
): MetricValue => {
    let changePercent: number | undefined;
    let trend: 'up' | 'down' | 'stable' | undefined;
    
    if (previousValue !== undefined && previousValue !== 0) {
        changePercent = ((value - previousValue) / previousValue) * 100;
        if (Math.abs(changePercent) < 0.1) {
            trend = 'stable';
        } else if (changePercent > 0) {
            trend = 'up';
        } else {
            trend = 'down';
        }
    }
    
    return {
        value,
        formattedValue: formatNumber(value),
        label,
        type,
        changePercent,
        trend,
        previousValue
    };
};

/**
 * Extract time series data from columns (if columns represent time periods)
 * Excludes grand total columns and rows by default
 */
export const extractTimeSeries = (
    hierarchicalRows: Record<string, HierarchyNode>,
    hierarchicalColumns: ColumnHierarchyNode[],
    excludeGrandTotals: boolean = true
): TimeSeriesPoint[] => {
    const timeSeries: TimeSeriesPoint[] = [];
    
    hierarchicalColumns.forEach(column => {
        // Skip grand total columns
        if (excludeGrandTotals && isGrandTotalLabel(column.value)) {
            return;
        }
        
        const values = extractValuesFromNode(hierarchicalRows, column.key, excludeGrandTotals);
        const sum = values.reduce((acc, val) => acc + val, 0);
        
        timeSeries.push({
            label: column.value,
            value: sum,
            formattedDate: column.value // Can be enhanced to parse actual dates
        });
    });
    
    return timeSeries;
};

