import React from 'react';
import { HierarchyNode, ColumnHierarchyNode, LoadingState, RenderResult } from '@/types/monza/customPivotTable';
import { FieldInfo } from '@/types/monza/dynamicXmlaService';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';
import { CubeInfo } from '@/types/monza';
import { SortConfig } from '@/types/utils';

interface UseIconRenderersProps {
    cubeInfo: CubeInfo;
    selectedRows: FieldInfo[];
    selectedColumns: FieldInfo[];
    selectedValues: FieldInfo[];
    loadingRowDrillDown: LoadingState;
    loadingColumnDrillDown: LoadingState;
    handleRowClick: (item: HierarchyNode) => Promise<void>;
    handleColumnClick: (item: ColumnHierarchyNode) => Promise<void>;
    isAnyColumnLoading: () => boolean;
    sortConfig: SortConfig | null;
}

export const useIconRenderers = ({
    cubeInfo,
    selectedRows,
    selectedColumns,
    selectedValues,
    loadingRowDrillDown,
    loadingColumnDrillDown,
    handleRowClick,
    handleColumnClick,
    isAnyColumnLoading,
    sortConfig
}: UseIconRenderersProps) => {

    const getExpandIcon = (item: HierarchyNode): RenderResult => {
        const maxLevel = cubeInfo.dimensionLevels.find(dimension => dimension.name === item.parentDimension)?.length;

        if (maxLevel) {
            if (item.originalLevel !== null && (maxLevel - 1) <= item.originalLevel) {
                return null;
            }
            else if (item.mdxData && item.mdxData.level !== null && item.mdxData.level !== -1 && (maxLevel - 1) <= item.mdxData.level) {
                return null;
            }
        } else {
            return null;
        }

        const hasMultipleRowDimensions = selectedRows.length > 1;
        const hasSameParent = Object.values(item.children).some(
            (child: HierarchyNode) => child.parentDimension === item.parentDimension
        );

        if (hasMultipleRowDimensions) {
            return (
                <span
                    className="cursor-pointer text-sm text-blue-600 w-4 h-4 flex items-center justify-center rounded transition-all duration-200 font-semibold hover:text-blue-700 hover:bg-blue-100 focus:outline-2 focus:outline-blue-500 focus:outline-offset-2"
                    onClick={async (e) => {
                        e.stopPropagation();
                        handleRowClick(item);
                    }}
                    title={Object.keys(item.children).length > 0 ? "Click to collapse" : "Click to expand"}
                >
                    {loadingRowDrillDown.has(item.key as string) ? '⏳' : hasSameParent ? '➖' : '➕'}
                </span>
            );
        }

        return (
            <span
                className="cursor-pointer text-sm text-blue-600 w-4 h-4 flex items-center justify-center rounded transition-all duration-200 font-semibold hover:text-blue-700 hover:bg-blue-100 focus:outline-2 focus:outline-blue-500 focus:outline-offset-2"
                onClick={async (e) => {
                    e.stopPropagation();
                    handleRowClick(item);
                }}
                title={Object.keys(item.children).length > 0 ? "Click to collapse" : "Click to expand"}
            >
                {loadingRowDrillDown.has(item.key as string) ? '⏳' :
                    item.children && Object.keys(item.children).length > 0 ? '▼' : '▶'
                }
            </span>
        );
    };

    const getColumnExpandIcon = (item: ColumnHierarchyNode): RenderResult => {
        if (item.allMember) {
            return null;
        }

        const measures = cubeInfo.measures.map(m => m.name);
        const calculatedMembers = cubeInfo.calculatedMembers.map(m => m.name);
        const IsMeasures = measures.includes(item.key) || calculatedMembers.includes(item.key);
        if (IsMeasures) {
            return null;
        }
        const maxLevel = cubeInfo.dimensionLevels.find(dimension => dimension.name === item.parentDimension)?.length;
        if (maxLevel) {
            if (item.mdxData && item.mdxData.level !== null && item.mdxData.level !== -1 && (maxLevel - 1) <= item.mdxData.level) {
                return null;
            } else if (!item.mdxData && (maxLevel - 1) <= item.level) {
                return null;
            }
        } else {
            return null;
        }

        const hasMultipleColumnDimensions = selectedColumns.length > 1 || selectedValues.length > 1;
        const hasSameParent = Object.values(item.children).length > 0 && Object.values(item.children).every(
            (child: ColumnHierarchyNode) => !measures.includes(child.key) && child.parentDimension === item.parentDimension
        );

        if (hasMultipleColumnDimensions) {
            return (
                <span
                    className="cursor-pointer text-sm text-blue-600 w-4 h-4 flex items-center justify-center rounded transition-all duration-200 font-semibold hover:text-blue-700 hover:bg-blue-100 focus:outline-2 focus:outline-blue-500 focus:outline-offset-2"
                    onClick={() => !isAnyColumnLoading() && handleColumnClick(item)}
                    title={hasSameParent ? "Click to collapse" : "Click to expand"}
                >
                    {loadingColumnDrillDown.has(item.key as string) ? '⏳' : hasSameParent ? '➖' : '➕'}
                </span>
            );
        }

        return (
            <span
                className="cursor-pointer text-sm text-blue-600 w-4 h-4 flex items-center justify-center rounded transition-all duration-200 font-semibold hover:text-blue-700 hover:bg-blue-100 focus:outline-2 focus:outline-blue-500 focus:outline-offset-2"
                onClick={() => !isAnyColumnLoading() && handleColumnClick(item)}
                title={item.children && Object.keys(item.children).length > 0 ? "Click to collapse" : "Click to expand"}
            >
                {
                    loadingColumnDrillDown.has(item.key) ?
                        '⏳' :
                        item.children && Object.keys(item.children).length > 0 ? '▼' : '▶'
                }
            </span>
        );
    };

    const getSortIcon = (columnKey: string, parentKey: string, onSort?: (key: string) => void, isParent?: boolean) => {
        if (!columnKey || isParent) return null;

        const measures = cubeInfo.measures.map(m => m.name);
        const calculatedMembers = cubeInfo.calculatedMembers.map(m => m.name);
        const IsMeasures = measures.includes(parentKey) || calculatedMembers.includes(parentKey);
        if (!IsMeasures && selectedValues.length > 1 && parentKey !== 'rowLabel') {
            return null;
        }

        const isActive = sortConfig?.key === columnKey;
        const direction = isActive ? sortConfig?.direction : null;

        const handleClick = (e: React.MouseEvent) => {
            e.stopPropagation();
            onSort?.(columnKey);
        };

        if (direction === 'asc') {
            return <ChevronUp className="w-4 h-4 text-blue-600 cursor-pointer" onClick={handleClick} />;
        } else if (direction === 'desc') {
            return <ChevronDown className="w-4 h-4 text-blue-600 cursor-pointer" onClick={handleClick} />;
        } else {
            return <ChevronsUpDown className="w-4 h-4 text-gray-400 hover:text-gray-600 cursor-pointer" onClick={handleClick} />;
        }
    };

    return {
        getExpandIcon,
        getColumnExpandIcon,
        getSortIcon
    };
};
