import { useCallback } from 'react';
import { HierarchyNode, ColumnHierarchyNode, LoadingState } from '@/types/monza/customPivotTable';
import { FieldInfo } from '@/types/monza/dynamicXmlaService';
import { DrillDownHierarchyLevel } from '@/types/monza/utils';
import { SortConfig } from '@/types/utils';

interface UseClickHandlersProps {
    selectedConnection: unknown;
    selectedColumns: FieldInfo[];
    selectedValues: FieldInfo[];
    loadingRowDrillDown: LoadingState;
    loadingColumnDrillDown: LoadingState;
    setLoadingRowDrillDown: (updater: (prev: LoadingState) => LoadingState) => void;
    setLoadingColumnDrillDown: (updater: (prev: LoadingState) => LoadingState) => void;
    setSelectedColumnsForQuery: (updater: (prev: Set<unknown>) => Set<unknown>) => void;
    onDrillDownUpdate?: (parentDimension: string, field: string, hierarchy: DrillDownHierarchyLevel[], type: string) => void;
    getTopLevelName: (parentDimension: string) => string | undefined;
    setSortConfig: (updater: (prev: SortConfig | null) => SortConfig | null) => void;
}

export const useClickHandlers = ({
    selectedConnection,
    selectedColumns,
    selectedValues,
    loadingRowDrillDown,
    loadingColumnDrillDown,
    setLoadingRowDrillDown,
    setLoadingColumnDrillDown,
    setSelectedColumnsForQuery,
    onDrillDownUpdate,
    getTopLevelName,
    setSortConfig
}: UseClickHandlersProps) => {
    
    const isAnyColumnLoading = useCallback((): boolean => {
        return loadingColumnDrillDown.size > 0;
    }, [loadingColumnDrillDown]);

    const isAnyRowLoading = useCallback((): boolean => {
        return loadingRowDrillDown.size > 0;
    }, [loadingRowDrillDown]);

    const handleColumnClick = useCallback(async (item: ColumnHierarchyNode): Promise<void> => {
        if (!selectedConnection) {
            console.log('No connection selected, cannot perform drill-down');
            return;
        }
        
        if (isAnyColumnLoading()) {
            console.log('Another column is currently loading, please wait...');
            return;
        }

        setLoadingColumnDrillDown((prev: LoadingState) => new Set([...prev, item.key || '']));

        try {
            const columnKey = item.value;

            setSelectedColumnsForQuery((prev) => {
                const newSelectedColumns = new Set(prev);
                if (newSelectedColumns.has(columnKey)) {
                    newSelectedColumns.delete(columnKey);
                } else {
                    newSelectedColumns.add(columnKey);
                }
                return newSelectedColumns;
            });

            if (item.parentDimension && item.field && onDrillDownUpdate) {
                let hierarchy = [];
                if ((selectedColumns.length > 1 || selectedValues.length > 1) && item.mdxData && item.mdxData.path !== null) {
                    const keys = item.mdxData.path.map((pathItem: string) => `[${pathItem}]`).join('.');
                    const parentField = `[${item.parentDimension}].${keys}`;
                    hierarchy = [
                        {
                            level: item.level,
                            mdxLevel: item.mdxData.level,
                            members: [parentField]
                        }
                    ];
                } else {
                    const keys = item.path?.map((item: string) => `[${item}]`).join('.');
                    const parentField = `[${item.parentDimension}].${keys}`;
                    hierarchy = [
                        {
                            level: item.level,
                            members: [parentField]
                        }
                    ];
                }

                onDrillDownUpdate(item.parentDimension, item.field, hierarchy, 'column');
            }
        } catch (error) {
            console.error('Error in column click:', error);
        }
    }, [selectedConnection, selectedColumns.length, selectedValues.length, isAnyColumnLoading, setLoadingColumnDrillDown, setSelectedColumnsForQuery, onDrillDownUpdate]);

    const handleRowClick = useCallback(async (item: HierarchyNode): Promise<void> => {
        if (!selectedConnection) {
            console.log('No connection selected, cannot perform drill-down');
            return;
        }

        if (isAnyRowLoading()) {
            console.log('Another row is currently loading, please wait...');
            return;
        }

        setLoadingRowDrillDown((prev: LoadingState) => new Set([...prev, item.key || '']));

        try {
            if (item.parentDimension && item.field && onDrillDownUpdate) {
                let hierarchy = [];
                if (item.mdxData && item.mdxData.path !== null) {
                    const keys = item.mdxData.path.map((pathItem: string) => `[${pathItem}]`).join('.');
                    const parentField = `[${item.parentDimension}].${keys}`;
                    hierarchy = [
                        {
                            level: item.level,
                            mdxLevel: item.mdxData.level,
                            members: [parentField]
                        }
                    ];
                } else {
                    const keys = item.path?.map((pathItem: string) => `[${pathItem}]`).join('.') || '';
                    const parentField = `[${item.parentDimension}].${keys}`;
                    hierarchy = [
                        {
                            level: item.level,
                            members: [parentField]
                        }
                    ];
                }

                const topLevelName = getTopLevelName(item.parentDimension) || item.field;
                onDrillDownUpdate(item.parentDimension, topLevelName, hierarchy, 'row');
            }
        } catch (error) {
            console.error('Error executing row drill-down:', error);
        }
    }, [selectedConnection, isAnyRowLoading, setLoadingRowDrillDown, onDrillDownUpdate, getTopLevelName]);

    const handleSort = (key: string) => {
        setSortConfig(prevConfig => {
            if (prevConfig?.key === key) {
                // Same column clicked - cycle through states
                if (prevConfig.direction === null) {
                    return { key, direction: 'asc' };
                } else if (prevConfig.direction === 'asc') {
                    return { key, direction: 'desc' };
                } else {
                    return { key, direction: null };
                }
            } else {
                // Different column clicked - start with asc
                return { key, direction: 'asc' };
            }
        });
    };

    return {
        handleColumnClick,
        handleRowClick,
        isAnyColumnLoading,
        isAnyRowLoading,
        handleSort
    };
};
