import React from 'react';
import { HierarchyNode, ColumnHierarchyNode, FlattenResult, PivotDataResult } from '@/types/monza/customPivotTable';
import PivotTableHeader from './PivotTableHeader';
import PivotTableBody from './PivotTableBody';
import PieChart from './PieChart';
import BarChart from './BarChart';
import { SortConfig } from '@/types/utils';
import { CellSizingCollection } from '@/types/cellFormatting';

interface PivotTableViewProps {
    viewMode: string;
    pivotData: PivotDataResult;
    showComparison: boolean;
    getColumnExpandIcon: (item: ColumnHierarchyNode) => React.ReactNode;
    getExpandIcon: (item: HierarchyNode) => React.ReactNode;
    getRowIndentation: (level: number) => number;
    formatValue: (value: string | number | undefined, cellKey?: string) => string | number;
    renderNestedChildren: (node: ColumnHierarchyNode, targetLevel: number, parentKey: string, childKey: string, getSortIcon: (columnKey: string, parentKey: string) => React.ReactNode, getColumnExpandIcon?: (item: ColumnHierarchyNode) => React.ReactNode, sortConfig?: SortConfig | null) => React.ReactNode;
    renderHierarchicalRows: (node: Record<string, HierarchyNode>, level?: number, parentPath?: string[], parentDimension?: string, parentOriginalPath?: string[]) => FlattenResult<HierarchyNode>;
    renderHierarchicalColumns: (columns: ColumnHierarchyNode[]) => FlattenResult<ColumnHierarchyNode>;
    chartData: Array<{ label: string; value: number }>;
    sortConfig?: SortConfig| null;
    getSortIcon: (columnKey: string, parentKey: string, isParent?: boolean) => React.ReactNode;
    onCellContextMenu?: (event: React.MouseEvent, rowKey: string, columnKey: string) => void;
    onCellClick?: (cellKey: string) => void;
    onHeaderContextMenu?: (event: React.MouseEvent, headerKey: string, headerType: 'row' | 'column') => void;
    onHeaderClick?: (headerKey: string) => void;
    selectedCell?: string | null;
    cellFormatting?: any;
    cellSizing?: CellSizingCollection;
    isRowVisible?: boolean;
}

const PivotTableView: React.FC<PivotTableViewProps> = ({
    viewMode,
    pivotData,
    showComparison,
    getColumnExpandIcon,
    getExpandIcon,
    getRowIndentation,
    formatValue,
    renderNestedChildren,
    renderHierarchicalRows,
    renderHierarchicalColumns,
    chartData,
    sortConfig,
    getSortIcon,
    onCellContextMenu,
    onCellClick,
    onHeaderContextMenu,
    onHeaderClick,
    selectedCell,
    cellFormatting,
    cellSizing,
    isRowVisible
}) => {
    if (!pivotData.hierarchicalRows || (Object.keys(pivotData.hierarchicalRows).length === 0 && pivotData.grandTotals === null)) {
        return (
            <div className="py-16 px-5 text-center text-gray-500 rounded-xl mx-5 border-2 border-dashed border-gray-200 bg-gray-50 before:content-['📊'] before:text-5xl before:block before:mb-4 before:opacity-60">
                <p className="m-2 text-base font-medium">Please configure rows and values to see the hierarchical pivot table.</p>
                <p className="m-2 text-base font-medium">Available data: {pivotData.hierarchicalData?.length || 0} rows</p>
            </div>
        );
    }

    if (viewMode === 'table') {
        return (
            <table className="w-full border-separate border-spacing-0 bg-white text-sm rounded-lg overflow-hidden border border-gray-200 text-gray-900">
                <thead>
                    <PivotTableHeader
                        hierarchicalColumns={pivotData.hierarchicalColumns}
                        columnGrouped={pivotData.columnGrouped}
                        getColumnExpandIcon={getColumnExpandIcon}
                        renderNestedChildren={renderNestedChildren}
                        renderHierarchicalColumns={renderHierarchicalColumns}
                        sortConfig={sortConfig}
                        getSortIcon={getSortIcon}
                        onHeaderContextMenu={onHeaderContextMenu}
                        onHeaderClick={onHeaderClick}
                        selectedCell={selectedCell}
                        cellFormatting={cellFormatting}
                        cellSizing={cellSizing}
                        isRowVisible={isRowVisible}
                    />
                </thead>
                {/* {pivotData.grandTotals && ( */}
                    <PivotTableBody
                        hierarchicalRows={pivotData.hierarchicalRows}
                        hierarchicalColumns={pivotData.hierarchicalColumns}
                        grandTotals={pivotData.grandTotals || null}
                        getExpandIcon={getExpandIcon}
                        getRowIndentation={getRowIndentation}
                        formatValue={formatValue}
                        showComparison={showComparison}
                        renderHierarchicalRows={renderHierarchicalRows}
                        renderHierarchicalColumns={renderHierarchicalColumns}
                        onCellContextMenu={onCellContextMenu}
                        onCellClick={onCellClick}
                        onHeaderContextMenu={onHeaderContextMenu}
                        onHeaderClick={onHeaderClick}
                        selectedCell={selectedCell}
                        cellFormatting={cellFormatting}
                        cellSizing={cellSizing}
                        isRowVisible={isRowVisible}
                    />
                {/* )} */}
            </table>
        );
    }

    if (viewMode === 'pie') {
        return (
            <PieChart
                data={chartData}
                title="Data Distribution (Pie Chart)"
            />
        );
    }

    if (viewMode === 'bar') {
        return (
            <BarChart
                data={chartData}
                title="Data Comparison (Bar Chart)"
            />
        );
    }

    return null;
};

export default PivotTableView;
