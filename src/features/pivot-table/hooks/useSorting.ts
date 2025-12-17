import { useMemo } from 'react';
import { HierarchyNode, PivotDataResult } from '@/types/monza/customPivotTable';
import { SortConfig } from '@/types/utils';

export const useSorting = (filteredPivotData: PivotDataResult, sortConfig: SortConfig | null) => {
    return useMemo(() => {
        if (!sortConfig || !sortConfig.direction) {
            return filteredPivotData;
        }

        // Simple sorting - flattens hierarchy and sorts all items together
        const flattenAllNodes = (nodes: Record<string, HierarchyNode>, parentPath: string[] = []): HierarchyNode[] => {
            const result: HierarchyNode[] = [];

            Object.values(nodes).forEach(node => {
                const currentPath = [...parentPath, node.value];
                const flattenedNode = {
                    ...node,
                    path: currentPath,
                    key: currentPath.join('|')
                };
                result.push(flattenedNode);

                // Recursively flatten children
                if (node.children && Object.keys(node.children).length > 0) {
                    result.push(...flattenAllNodes(node.children, currentPath));
                }
            });

            return result;
        };

        // Helper function to get value by path - supports n-level nesting
        const getValueByPath = (totals: Record<string, unknown>, path: string[]): number => {
            let current: unknown = totals;
            
            for (const key of path) {
                if (!current || typeof current !== 'object') return 0;
                
                const currentObj = current as Record<string, unknown>;
                if ('children' in currentObj && currentObj.children && typeof currentObj.children === 'object') {
                    current = (currentObj.children as Record<string, unknown>)[key];
                } else if (key in currentObj) {
                    current = currentObj[key];
                } else {
                    return 0;
                }
            }
            
            if (current && typeof current === 'object' && 'value' in current) {
                const value = (current as { value: unknown }).value;
                return typeof value === 'number' ? value : 0;
            }
            
            return 0;
        };

        // Flatten all nodes
        const allNodes = flattenAllNodes(filteredPivotData.hierarchicalRows || {});
        
        // Sort all nodes together
        const sortedNodes = allNodes.sort((a, b) => {
            let aValue: unknown = '';
            let bValue: unknown = '';

            if (sortConfig.key === 'rowLabel') {
                aValue = a.value?.toString() || '';
                bValue = b.value?.toString() || '';
            } else {
                // Parse the sort key to handle n-level nesting
                let keyPath: string[];
                
                if (sortConfig.key.includes('-')) {
                    // Multi-level key: split by '-' to get the path
                    keyPath = sortConfig.key.split('-');
                } else {
                    // Single-level key
                    keyPath = [sortConfig.key];
                }
                
                // Use path-based access for both simple and complex keys
                aValue = getValueByPath(a.totals || {}, keyPath);
                bValue = getValueByPath(b.totals || {}, keyPath);
                
                // Fallback: try direct access for simple keys
                if (aValue === 0 && keyPath.length === 1) {
                    const directA = a.totals?.[sortConfig.key];
                    if (directA && typeof directA === 'object' && 'value' in directA) {
                        aValue = (directA as { value: number }).value;
                    }
                }
                
                if (bValue === 0 && keyPath.length === 1) {
                    const directB = b.totals?.[sortConfig.key];
                    if (directB && typeof directB === 'object' && 'value' in directB) {
                        bValue = (directB as { value: number }).value;
                    }
                }

                // Convert to numbers for numeric comparison
                aValue = parseFloat(String(aValue)) || 0;
                bValue = parseFloat(String(bValue)) || 0;
            }

            // Perform comparison
            if (sortConfig.direction === 'asc') {
                return (aValue as string | number) < (bValue as string | number) ? -1 : (aValue as string | number) > (bValue as string | number) ? 1 : 0;
            } else {
                return (aValue as string | number) > (bValue as string | number) ? -1 : (aValue as string | number) < (bValue as string | number) ? 1 : 0;
            }
        });

        return {
            ...filteredPivotData,
            hierarchicalRows: sortedNodes
        };
    }, [filteredPivotData, sortConfig]);
};
