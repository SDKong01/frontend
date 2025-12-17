import React from 'react';
import { HierarchyNode, ColumnHierarchyNode, FlattenResult } from '@/types/monza/customPivotTable';
import { SortConfig } from '@/types/utils';

// Function to render hierarchical rows in Excel-like format
export const renderHierarchicalRows = (
    node: Record<string, HierarchyNode>, 
    level: number = 0, 
    parentPath: string[] = [], 
    parentOriginalPath: string[] = [],
    cubeInfo: { dimensionLevels: Array<{ name: string; levels: Array<{ name: string; number: number }> }> }
): FlattenResult<HierarchyNode> => {
    if (!node || typeof node !== 'object') {
        return [];
    }

    const rows: FlattenResult<HierarchyNode> = [];

    // Find all values that appear as children of other nodes to avoid duplicates
    const childValues = new Set<string>();
    if (level === 0) {
        Object.values(node).forEach(item => {
            if (item.children && Object.keys(item.children).length > 0) {
                Object.keys(item.children).forEach(childKey => {
                    childValues.add(childKey);
                });
            }
        });
    }

    const sortedKeys = Object.keys(node).sort((a, b) => {
        // Try to sort numerically if possible (for years)
        const numA = parseInt(a);
        const numB = parseInt(b);
        if (!isNaN(numA) && !isNaN(numB)) {
            return numA - numB;
        }
        // Fallback to string comparison
        return a.localeCompare(b);
    });

    sortedKeys.forEach(key => {
        const item = node[key];
        if (!item || typeof item !== 'object') {
            return;
        }

        const currentPath = [...parentPath, item.value];
        let originalPath = null;
        const cubeData = cubeInfo.dimensionLevels.find(dimLevel => dimLevel.name === item.parentDimension);
        const originalLevel = cubeData?.levels.find(level => level.name === item.field)?.number;

        if (originalLevel === 0) {
            // For top-level items, use the parentDimension and value
            originalPath = [item.value];
        } else {
            originalPath = [...parentOriginalPath, item.value];
        }

        const currentKey = currentPath.join('|');
        const hasChildren = Object.keys(item.children || {}).length > 0;

        // Create the row for this item
        const row = {
            ...item,
            path: currentPath,
            mdxData: {
                path: originalPath || [],
                level: originalLevel || 0,
            },
            key: currentKey,
            level: level,
            hasChildren: hasChildren,
            isLeaf: !hasChildren,
            // Ensure parentDimension and name are preserved
            parentDimension: item.parentDimension || item.field,
            name: item.name || item.value
        };

        // Only include items that are:
        // 1. Not children of other items at top level (to avoid duplicates)
        // 2. OR are at a deeper level (children of expanded parents)
        const isTopLevelChild = level === 0 && childValues.has(item.value);
        const shouldInclude = !isTopLevelChild && item.value !== 'Grand Total';

        if (shouldInclude) {
            rows.push(row);
        }

        // If expanded and has children, render children below the parent
        if (hasChildren) {
            const childRows = renderHierarchicalRows(item.children, level + 1, currentPath, originalPath, cubeInfo);
            rows.push(...childRows);
        }
    });

    return rows;
};

// Function to render hierarchical columns in Excel-like format
export const renderHierarchicalColumns = (columns: ColumnHierarchyNode[]): FlattenResult<ColumnHierarchyNode> => {
    if (!columns || columns.length === 0) {
        return [];
    }

    const renderedColumns: FlattenResult<ColumnHierarchyNode> = [];
    const processedKeys = new Set();

    columns.forEach(col => {
        if (processedKeys.has(col.key)) {
            return; // Skip already processed columns
        }

        const hasChildren = col.children && Object.keys(col.children).length > 0;
        // Add the main column
        renderedColumns.push({
            ...col,
            hasChildren: hasChildren,
            isLeaf: !hasChildren
        });

        processedKeys.add(col.key);

        // If expanded and has children, add child columns
        if (hasChildren) {
            // For now, we'll add placeholder child columns
            // In a full implementation, you'd traverse the actual column hierarchy
            Object.keys(col.children).forEach(childKey => {
                const childCol = col.children[childKey];
                if (childCol && !processedKeys.has(childCol.key)) {
                    renderedColumns.push({
                        ...childCol,
                        level: col.level + 1,
                        hasChildren: false,
                        isLeaf: true,
                    });
                    processedKeys.add(childCol.key);
                }
            });
        }
    });
    return renderedColumns;
};

// Helper function to recursively render nested column children
export const renderNestedChildren = (
    node: ColumnHierarchyNode, 
    targetLevel: number, 
    parentKey: string, 
    childKey: string,
    getSortIcon: (columnKey: string, parentKey: string, isParent?: boolean) => React.ReactNode,
    getColumnExpandIcon?: (item: ColumnHierarchyNode) => React.ReactNode,
    sortConfig?: SortConfig | null
): React.ReactNode => {

    if (node.level === targetLevel) {
        // This is the target level, render it
        const flattenToLeafColumns = (column: ColumnHierarchyNode): ColumnHierarchyNode[] => {
            if (!column.children || Object.keys(column.children).length === 0) {
                return [column];
            } else {
                const leafColumns: ColumnHierarchyNode[] = [];
                Object.keys(column.children).forEach(grandChildKey => {
                    const grandChild = column.children[grandChildKey];
                    leafColumns.push(...flattenToLeafColumns(grandChild));
                });
                return leafColumns;
            }
        };
        const childCount = flattenToLeafColumns(node).length;
        const columnKey = node.path.join('-');
        return (
            <th
                key={columnKey}
                id={columnKey}
                colSpan={childCount}
                className="relative px-4 py-3 text-left font-semibold text-gray-700 border-b border-r border-gray-200 sticky top-0 z-10 text-sm transition-colors duration-200 bg-gray-50 hover:bg-gray-100 border-b border-gray-200 align-bottom min-w-[120px] transition-all duration-200 bg-gray-50 max-md:px-3 max-md:py-2 max-md:text-xs select-none"
            >
                <div className="flex items-center justify-between gap-2 px-2 py-2 font-medium text-gray-700 text-sm transition-all duration-200 hover:bg-gray-200 hover:rounded focus:outline-2 focus:outline-blue-500 focus:outline-offset-2">
                    <div className="flex items-center gap-2">
                        {getColumnExpandIcon && getColumnExpandIcon(node)}
                        <span className="truncate">{node.key}</span>
                    </div>
                    {getSortIcon?.(columnKey, node.key, node.children && Object.keys(node.children).length > 0)}
                </div>
            </th>
        );
    } else if (node.level < targetLevel && node.children && Object.keys(node.children).length > 0) {
        // This node is at a lower level, recursively render its children
        // Flatten the array of results and filter out nulls to satisfy the RenderResult type
        const results = Object.keys(node.children).map(grandChildKey => {
            const grandChild = node.children[grandChildKey];
            // Only call if grandChild is defined
            if (grandChild) {
                return renderNestedChildren(grandChild, targetLevel, parentKey, `${childKey}-${grandChildKey}`, getSortIcon, getColumnExpandIcon, sortConfig);
            }
            return null;
        });
        // Flatten and filter out nulls
        return results.flat().filter(Boolean) as React.ReactNode;
    } else {
        // Placeholder for alignment - calculate how many leaf columns this should span
        const flattenToLeafColumns = (column: ColumnHierarchyNode): ColumnHierarchyNode[] => {
            if (!column.children || Object.keys(column.children).length === 0) {
                return [column];
            } else {
                const leafColumns: ColumnHierarchyNode[] = [];
                Object.keys(column.children).forEach(grandChildKey => {
                    const grandChild = column.children[grandChildKey];
                    leafColumns.push(...flattenToLeafColumns(grandChild));
                });
                return leafColumns;
            }
        };
        const spanCount = flattenToLeafColumns(node).length;
        return <th key={`${parentKey}-${childKey}-placeholder`} id={`${parentKey}-${childKey}-placeholder`} className="px-4 py-3 text-left font-semibold text-gray-700 border-b border-r border-gray-200 sticky top-0 z-10 text-sm transition-colors duration-200 bg-gray-50 hover:bg-gray-100 border-b border-gray-200 align-bottom min-w-[120px] transition-all duration-200 bg-gray-50 max-md:px-3 max-md:py-2 max-md:text-xs" colSpan={spanCount}></th>;
    }
};

// Helper function to get row indentation
export const getRowIndentation = (level: number): number => {
    return level * 20; // 20px per level
};
