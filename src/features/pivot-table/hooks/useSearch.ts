import { useMemo } from 'react';
import { HierarchyNode, PivotDataResult } from '@/types/monza/customPivotTable';

export const useSearch = (pivotData: PivotDataResult, searchTerm: string) => {
    return useMemo(() => {
        if (!searchTerm.trim()) {
            return pivotData;
        }

        // Helper function to normalize numbers for search (handle commas)
        const normalizeSearchTerm = (term: string): string[] => {
            const variations = [term.toLowerCase()];
            
            // If the search term contains numbers, create variations with/without commas
            if (/\d/.test(term)) {
                // Remove all commas for number matching
                const withoutCommas = term.replace(/,/g, '');
                if (withoutCommas !== term) {
                    variations.push(withoutCommas.toLowerCase());
                }
                
                // Add version with commas if it doesn't have them
                const numberMatch = term.match(/\d+/g);
                if (numberMatch) {
                    numberMatch.forEach(num => {
                        if (num.length > 3 && !num.includes(',')) {
                            // Add commas to large numbers
                            const withCommas = num.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
                            variations.push(term.replace(num, withCommas).toLowerCase());
                        }
                    });
                }
            }
            
            return variations;
        };

        // Filter the hierarchical rows recursively - supports n-level nesting
        const filterHierarchyRecursive = (nodes: Record<string, HierarchyNode>): Record<string, HierarchyNode> => {
            const filtered: Record<string, HierarchyNode> = {};
            
            Object.entries(nodes).forEach(([key, node]) => {
                // Check if this node matches the search term
                const valueMatch = node.value?.toString().toLowerCase().includes(searchTerm.toLowerCase());
                const fieldMatch = node.field?.toLowerCase().includes(searchTerm.toLowerCase());
                const dimensionMatch = node.parentDimension?.toLowerCase().includes(searchTerm.toLowerCase());
                
                const searchVariations = normalizeSearchTerm(searchTerm);

                // Recursively check totals at any depth
                const checkTotalsRecursively = (totals: Record<string, unknown>): boolean => {
                    return Object.values(totals).some((total: unknown) => {
                        if (typeof total === 'object' && total !== null) {
                            if ('value' in total) {
                                const valueStr = (total as { value: unknown }).value?.toString().toLowerCase();
                                if (valueStr) {
                                    // Check all search variations
                                    const valueVariations = normalizeSearchTerm(valueStr);
                                    if (searchVariations.some(searchVar => 
                                        valueVariations.some(valueVar => valueVar.includes(searchVar))
                                    )) {
                                        return true;
                                    }
                                }
                            }
                            if ('children' in total && (total as { children?: Record<string, unknown> }).children) {
                                return checkTotalsRecursively((total as { children: Record<string, unknown> }).children);
                            }
                        } else if (total) {
                            const totalStr = total.toString().toLowerCase();
                            const totalVariations = normalizeSearchTerm(totalStr);
                            if (searchVariations.some(searchVar => 
                                totalVariations.some(totalVar => totalVar.includes(searchVar))
                            )) {
                                return true;
                            }
                        }
                        return false;
                    });
                };

                const totalsMatch = checkTotalsRecursively(node.totals || {});
                const nodeMatches = valueMatch || fieldMatch || dimensionMatch || totalsMatch;
                
                // Recursively filter children
                const filteredChildren = node.children ? filterHierarchyRecursive(node.children) : {};
                const hasMatchingChildren = Object.keys(filteredChildren).length > 0;
                
                // Include this node if it matches or has matching children
                if (nodeMatches || hasMatchingChildren) {
                    filtered[key] = {
                        ...node,
                        children: filteredChildren
                    };
                }
            });
            
            return filtered;
        };

        const filteredRows = filterHierarchyRecursive(pivotData.hierarchicalRows || {});

        return {
            ...pivotData,
            hierarchicalRows: filteredRows
        };
    }, [pivotData, searchTerm]);
};
