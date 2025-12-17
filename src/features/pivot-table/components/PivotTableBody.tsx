import React from 'react';
import { HierarchyNode, ColumnHierarchyNode, FlattenResult } from '@/types/monza/customPivotTable';
import { RenderValueCells } from '@/components/composed/monza';
import { CellSizingCollection } from '@/types/cellFormatting';

interface PivotTableBodyProps {
    hierarchicalRows: Record<string, HierarchyNode>;
    hierarchicalColumns: FlattenResult<ColumnHierarchyNode>;
    grandTotals: HierarchyNode | null;
    getExpandIcon: (item: HierarchyNode) => React.ReactNode;
    getRowIndentation: (level: number) => number;
    formatValue: (value: string | number | undefined, cellKey?: string) => string | number;
    showComparison: boolean;
    renderHierarchicalRows: (node: Record<string, HierarchyNode>, level?: number, parentPath?: string[], parentDimension?: string, parentOriginalPath?: string[]) => FlattenResult<HierarchyNode>;
    renderHierarchicalColumns: (columns: ColumnHierarchyNode[]) => FlattenResult<ColumnHierarchyNode>;
    onCellContextMenu?: (event: React.MouseEvent, rowKey: string, columnKey: string) => void;
    onCellClick?: (cellKey: string) => void;
    onHeaderContextMenu?: (event: React.MouseEvent, headerKey: string, headerType: 'row' | 'column') => void;
    onHeaderClick?: (headerKey: string) => void;
    selectedCell?: string | null;
    cellFormatting?: any;
    cellSizing?: CellSizingCollection;
    isRowVisible?: boolean;
}

const PivotTableBody: React.FC<PivotTableBodyProps> = ({
    hierarchicalRows,
    hierarchicalColumns,
    grandTotals,
    getExpandIcon,
    getRowIndentation,
    formatValue,
    showComparison,
    renderHierarchicalRows,
    renderHierarchicalColumns,
    onCellContextMenu,
    onCellClick,
    onHeaderContextMenu,
    onHeaderClick,
    selectedCell,
    cellFormatting,
    cellSizing,
    isRowVisible
}) => {

    return (
        <tbody>
            {renderHierarchicalRows(hierarchicalRows).map((item) => {
                // Apply formatting to row header
                const rowHeaderKey = `header-row-${item.key}`;
                const rowHeaderIsSelected = selectedCell === rowHeaderKey;
                const rowHeaderStyle = cellFormatting?.formats?.[rowHeaderKey]?.styleConfig;

                // Build dynamic inline styles for row header
                const rowHeaderInlineStyle: React.CSSProperties = { paddingLeft: `${getRowIndentation(item.level) + 20}px` };
                if (rowHeaderStyle) {
                    if (rowHeaderStyle.fontFamily) rowHeaderInlineStyle.fontFamily = rowHeaderStyle.fontFamily;
                    if (rowHeaderStyle.fontSize) rowHeaderInlineStyle.fontSize = `${rowHeaderStyle.fontSize}px`;
                    if (rowHeaderStyle.fontWeight) rowHeaderInlineStyle.fontWeight = rowHeaderStyle.fontWeight;
                    if (rowHeaderStyle.fontStyle) rowHeaderInlineStyle.fontStyle = rowHeaderStyle.fontStyle;
                    if (rowHeaderStyle.textDecoration) rowHeaderInlineStyle.textDecoration = rowHeaderStyle.textDecoration;
                    if (rowHeaderStyle.textColor !== undefined) rowHeaderInlineStyle.color = rowHeaderStyle.textColor;
                    if (rowHeaderStyle.backgroundColor !== undefined) rowHeaderInlineStyle.backgroundColor = rowHeaderStyle.backgroundColor;
                    if (rowHeaderStyle.borderTop) rowHeaderInlineStyle.borderTopStyle = rowHeaderStyle.borderStyle;
                    if (rowHeaderStyle.borderRight) rowHeaderInlineStyle.borderRightStyle = rowHeaderStyle.borderStyle;
                    if (rowHeaderStyle.borderBottom) rowHeaderInlineStyle.borderBottomStyle = rowHeaderStyle.borderStyle;
                    if (rowHeaderStyle.borderLeft) rowHeaderInlineStyle.borderLeftStyle = rowHeaderStyle.borderStyle;
                    if (rowHeaderStyle.borderStyle !== 'none' && (rowHeaderStyle.borderTop || rowHeaderStyle.borderRight || rowHeaderStyle.borderBottom || rowHeaderStyle.borderLeft)) {
                        rowHeaderInlineStyle.borderWidth = `${rowHeaderStyle.borderWidth || 1}px`;
                    }
                    if (rowHeaderStyle.borderColor !== undefined && (rowHeaderStyle.borderTop || rowHeaderStyle.borderRight || rowHeaderStyle.borderBottom || rowHeaderStyle.borderLeft)) {
                        rowHeaderInlineStyle.borderColor = rowHeaderStyle.borderColor;
                    }
                    if (rowHeaderStyle.textAlign) rowHeaderInlineStyle.textAlign = rowHeaderStyle.textAlign;
                    if (rowHeaderStyle.verticalAlign) rowHeaderInlineStyle.verticalAlign = rowHeaderStyle.verticalAlign;
                }

                // Apply custom row height if available
                const rowHeight = cellSizing?.rowHeights?.[item.key as keyof typeof cellSizing.rowHeights];
                const rowStyle: React.CSSProperties = rowHeight ? { height: `${rowHeight}px` } : {};

                return (
                    <tr
                        key={item.key}
                        style={rowStyle}
                        className={`transition-all duration-200 hover:bg-gray-50 ${item.level === 0 ? 'bg-white font-semibold' : item.level === 1 ? 'bg-gray-50 font-medium' : item.level === 2 ? 'bg-white font-normal' : item.level === 3 ? 'bg-gray-50 font-normal' : 'bg-white font-normal'} ${item.isDrillDown ? 'bg-gray-50 italic [&>td]:border-l-4 [&>td]:border-blue-500' : ''}`}
                    >
                        {isRowVisible && (
                            <td
                                onClick={() => onHeaderClick && onHeaderClick(rowHeaderKey)}
                                onContextMenu={(e) => onHeaderContextMenu && onHeaderContextMenu(e, rowHeaderKey, 'row')}
                                className={`font-medium text-gray-900 relative flex items-center gap-3 bg-gray-50 px-4 py-3 border-b border-r border-gray-100 align-middle transition-all duration-200 text-gray-900 max-md:px-3 max-md:py-2 max-md:text-xs cursor-pointer ${rowHeaderIsSelected ? 'ring-2 ring-blue-500 ring-inset bg-blue-50' : ''
                                    }`}
                                style={rowHeaderInlineStyle}
                            >
                                {getExpandIcon(item)}
                                <span className="flex-1">
                                    {item.value}
                                </span>
                            </td>
                        )}
                        <RenderValueCells
                            columns={renderHierarchicalColumns(hierarchicalColumns)}
                            item={item}
                            formatValue={formatValue}
                            showComparison={showComparison}
                            onCellContextMenu={onCellContextMenu}
                            onCellClick={onCellClick}
                            selectedCell={selectedCell}
                            cellFormatting={cellFormatting}
                            cellSizing={cellSizing}
                        />
                    </tr>
                )
            })}

            {/* Grand Total Row */}
            {grandTotals && grandTotals.totals && Object.keys(grandTotals.totals).length > 0 && (
                <tr className="font-semibold text-gray-900 border-t-2 border-gray-300 relative mt-2 bg-gray-50 animate-in slide-in-from-bottom-2 fade-in duration-500">
                    {isRowVisible && (
                        <td className="text-gray-900 font-semibold border-r border-gray-300 relative px-4 py-3 text-sm bg-gray-50 font-medium text-gray-900 relative flex items-center gap-3 bg-gray-50 px-4 py-3 border-b border-r border-gray-100 align-middle transition-all duration-200 text-gray-900 max-md:px-3 max-md:py-2 max-md:text-xs">
                            <strong className="font-semibold">Grand Total</strong>
                        </td>
                    )}
                    {renderHierarchicalColumns(hierarchicalColumns).flatMap(parent => {
                        if (parent.children && Object.keys(parent.children).length > 0) {
                            // Flatten all nested children to get only the leaf columns (same logic as data rows)
                            const flattenToLeafColumns = (column: ColumnHierarchyNode): ColumnHierarchyNode[] => {
                                if (!column.children || Object.keys(column.children).length === 0) {
                                    // This is a leaf column, return it
                                    return [column];
                                } else {
                                    // This column has children, recursively flatten them
                                    const leafColumns: ColumnHierarchyNode[] = [];
                                    Object.keys(column.children).forEach(childKey => {
                                        const child = column.children[childKey];
                                        leafColumns.push(...flattenToLeafColumns(child));
                                    });
                                    return leafColumns;
                                }
                            };

                            // Get all leaf columns for this parent
                            const leafColumns: ColumnHierarchyNode[] = [];
                            Object.keys(parent.children).forEach(childKey => {
                                const child = parent.children[childKey];
                                leafColumns.push(...flattenToLeafColumns(child));
                            });

                            if (parent.level !== 0) return null;
                            // Render only the leaf columns with their grand totals
                            return leafColumns.map((leafColumn: ColumnHierarchyNode, index: number) => {
                                // Get the grand total value by traversing the path in totals
                                let grandTotalValue: number = 0;
                                let currentTotals: Record<string, unknown> = grandTotals?.totals as Record<string, unknown>;

                                // Traverse the path to find the correct total
                                for (const pathItem of leafColumn.path) {
                                    const key = pathItem as string;
                                    if (currentTotals && currentTotals[key]) {
                                        currentTotals = currentTotals[key] as Record<string, unknown>;
                                    } else if (currentTotals && 'children' in currentTotals && (currentTotals as { children: Record<string, unknown> }).children[key]) {
                                        currentTotals = (currentTotals as { children: Record<string, unknown> }).children[key] as Record<string, unknown>;
                                    } else {
                                        break;
                                    }
                                }
                                // Get the value from the final object
                                grandTotalValue = (currentTotals as { value?: number })?.value || 0;
                                return (
                                    <td key={`grand-total-${parent.key}-leaf-${index}`} className="text-right font-mono font-medium text-sm relative text-gray-900 leading-tight whitespace-nowrap px-4 py-3 border-b border-r border-gray-100 align-middle transition-all duration-200 text-gray-900 font-semibold text-right text-gray-900 border-r border-gray-300 px-4 py-3 text-sm relative transition-all duration-300 max-md:px-3 max-md:py-2 max-md:text-xs">
                                        <strong className="text-sm">{formatValue(grandTotalValue)}</strong>
                                    </td>
                                );
                            });
                        } else {
                            // For parent columns without children, show the parent grand total
                            const totalValue = grandTotals?.totals[parent.key as keyof typeof grandTotals.totals];
                            const grandTotalValue = (totalValue as { value?: number })?.value || 0;
                            if (parent.level !== 0) return null;
                            return (
                                <td data-key={parent.key} key={`grand-total-${parent.key}`} className="text-right font-mono font-medium text-sm relative text-gray-900 leading-tight whitespace-nowrap px-4 py-3 border-b border-r border-gray-100 align-middle transition-all duration-200 text-gray-900 font-semibold text-right text-gray-900 border-r border-gray-300 px-4 py-3 text-sm relative transition-all duration-300 max-md:px-3 max-md:py-2 max-md:text-xs" id={`grand-total-${parent.key}`}>
                                    <strong className="text-sm">{formatValue(grandTotalValue)}</strong>
                                </td>
                            );
                        }
                    })}
                </tr>
            )}
        </tbody>
    );
};

export default PivotTableBody;
