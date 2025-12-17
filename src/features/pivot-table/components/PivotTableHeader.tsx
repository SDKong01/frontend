import React, { useState, useEffect } from 'react';
import { ColumnHierarchyNode, FlattenResult } from '@/types/monza/customPivotTable';
import { SortConfig } from '@/types/utils';
import { CellSizingCollection } from '@/types/cellFormatting';

interface PivotTableHeaderProps {
    hierarchicalColumns: FlattenResult<ColumnHierarchyNode>;
    columnGrouped: Record<string, ColumnHierarchyNode>;
    getColumnExpandIcon: (item: ColumnHierarchyNode) => React.ReactNode;
    renderNestedChildren: (node: ColumnHierarchyNode, targetLevel: number, parentKey: string, childKey: string, getSortIcon: (columnKey: string, parentKey: string) => React.ReactNode, getColumnExpandIcon?: (item: ColumnHierarchyNode) => React.ReactNode, sortConfig?: SortConfig | null) => React.ReactNode;
    renderHierarchicalColumns: (columns: ColumnHierarchyNode[]) => FlattenResult<ColumnHierarchyNode>;
    sortConfig?: SortConfig | null;
    getSortIcon: (columnKey: string, parentKey: string, isParent?: boolean) => React.ReactNode;
    onHeaderContextMenu?: (event: React.MouseEvent, headerKey: string, headerType: 'row' | 'column') => void;
    onHeaderClick?: (headerKey: string) => void;
    selectedCell?: string | null;
    cellFormatting?: any;
    cellSizing?: CellSizingCollection;
    isRowVisible?: boolean;
}

const PivotTableHeader: React.FC<PivotTableHeaderProps> = ({
    hierarchicalColumns,
    columnGrouped,
    getColumnExpandIcon,
    renderNestedChildren,
    renderHierarchicalColumns,
    sortConfig,
    getSortIcon,
    onHeaderContextMenu,
    onHeaderClick,
    selectedCell,
    cellFormatting,
    cellSizing,
    isRowVisible
}) => {
    // Column widths state for resizing
    const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});

    // Merge cellSizing widths with local state
    useEffect(() => {
        if (cellSizing?.columnWidths) {
            setColumnWidths(prev => ({ ...prev, ...cellSizing.columnWidths }));
        }
    }, [cellSizing]);

    // Handle mouse down for column resizing
    const handleMouseDown = (columnKey: string, e: React.MouseEvent) => {
        e.preventDefault();

        const startX = e.clientX;
        const startWidth = columnWidths[columnKey] || 120;

        const handleMouseMove = (e: MouseEvent) => {
            const newWidth = Math.max(80, startWidth + (e.clientX - startX));
            setColumnWidths(prev => ({ ...prev, [columnKey]: newWidth }));
        };

        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    };

    // Calculate the maximum depth of the column hierarchy
    const maxDepth = Math.max(...Object.values(columnGrouped || {}).map(col => {
        const getDepth = (node: ColumnHierarchyNode, depth = 0): number => {
            if (!node.children || Object.keys(node.children).length === 0) {
                return depth;
            }
            return Math.max(...Object.values(node.children).map(child => getDepth(child, depth + 1)));
        };
        return getDepth(col);
    }), 0);

    // Generate header rows dynamically
    const headerRows = [];

    // First row: Top-level columns (like 2016, 2017, 2018)
    // Apply formatting to Row Labels header
    const rowLabelKey = 'header-rowLabel';
    const rowLabelIsSelected = selectedCell === rowLabelKey;
    const rowLabelStyle = cellFormatting?.formats?.[rowLabelKey]?.styleConfig;

    // Build dynamic inline styles for Row Labels header - use cellSizing first, then columnWidths
    const rowLabelCustomWidth = cellSizing?.columnWidths['rowLabel'] || columnWidths['rowLabel'];
    const rowLabelInlineStyle: React.CSSProperties = {
        width: rowLabelCustomWidth || 150,
        minWidth: rowLabelCustomWidth || 120
    };
    if (rowLabelStyle) {
        if (rowLabelStyle.fontFamily) rowLabelInlineStyle.fontFamily = rowLabelStyle.fontFamily;
        if (rowLabelStyle.fontSize) rowLabelInlineStyle.fontSize = `${rowLabelStyle.fontSize}px`;
        if (rowLabelStyle.fontWeight) rowLabelInlineStyle.fontWeight = rowLabelStyle.fontWeight;
        if (rowLabelStyle.fontStyle) rowLabelInlineStyle.fontStyle = rowLabelStyle.fontStyle;
        if (rowLabelStyle.textDecoration) rowLabelInlineStyle.textDecoration = rowLabelStyle.textDecoration;
        if (rowLabelStyle.textColor !== undefined) rowLabelInlineStyle.color = rowLabelStyle.textColor;
        if (rowLabelStyle.backgroundColor !== undefined) rowLabelInlineStyle.backgroundColor = rowLabelStyle.backgroundColor;
        if (rowLabelStyle.borderTop) rowLabelInlineStyle.borderTopStyle = rowLabelStyle.borderStyle;
        if (rowLabelStyle.borderRight) rowLabelInlineStyle.borderRightStyle = rowLabelStyle.borderStyle;
        if (rowLabelStyle.borderBottom) rowLabelInlineStyle.borderBottomStyle = rowLabelStyle.borderStyle;
        if (rowLabelStyle.borderLeft) rowLabelInlineStyle.borderLeftStyle = rowLabelStyle.borderStyle;
        if (rowLabelStyle.borderStyle !== 'none' && (rowLabelStyle.borderTop || rowLabelStyle.borderRight || rowLabelStyle.borderBottom || rowLabelStyle.borderLeft)) {
            rowLabelInlineStyle.borderWidth = `${rowLabelStyle.borderWidth || 1}px`;
        }
        if (rowLabelStyle.borderColor !== undefined && (rowLabelStyle.borderTop || rowLabelStyle.borderRight || rowLabelStyle.borderBottom || rowLabelStyle.borderLeft)) {
            rowLabelInlineStyle.borderColor = rowLabelStyle.borderColor;
        }
        if (rowLabelStyle.textAlign) rowLabelInlineStyle.textAlign = rowLabelStyle.textAlign;
        if (rowLabelStyle.verticalAlign) rowLabelInlineStyle.verticalAlign = rowLabelStyle.verticalAlign;
    }

    const topLevelRow = (
        <tr key="header-row-0">
            {isRowVisible && (
                <th
                    rowSpan={maxDepth + 1}
                    onClick={() => onHeaderClick && onHeaderClick(rowLabelKey)}
                    onContextMenu={(e) => onHeaderContextMenu && onHeaderContextMenu(e, rowLabelKey, 'row')}
                    className={`relative px-4 py-3 text-left font-semibold text-gray-700 border-b border-r border-gray-200 sticky top-0 z-10 text-sm transition-colors duration-200 bg-gray-50 hover:bg-gray-100 max-md:px-3 max-md:py-2 max-md:text-xs select-none cursor-pointer ${rowLabelIsSelected ? 'ring-2 ring-blue-500 ring-inset bg-blue-50' : ''
                        }`}
                    style={rowLabelInlineStyle}
                >
                    <div className="flex items-center justify-between">
                        <span>Row Labels</span>
                        {getSortIcon('rowLabel', 'rowLabel')}
                    </div>
                    {/* Resize handle */}
                    <div
                        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-500 transition-colors"
                        onMouseDown={(e) => handleMouseDown('rowLabel', e)}
                    />
                </th>
            )}
            {renderHierarchicalColumns(hierarchicalColumns).map(parent => {
                if (parent.level !== 0) return null;

                // Calculate total leaf columns for proper colSpan
                const flattenToLeafColumns = (column: ColumnHierarchyNode) => {
                    if (!column.children || Object.keys(column.children).length === 0) {
                        return [column];
                    } else {
                        const leafColumns: ColumnHierarchyNode[] = [];
                        Object.keys(column.children).forEach(childKey => {
                            const child = column.children[childKey];
                            leafColumns.push(...flattenToLeafColumns(child as ColumnHierarchyNode));
                        });
                        return leafColumns;
                    }
                };

                const leafColumns: ColumnHierarchyNode[] = [];
                Object.keys(parent.children).forEach(childKey => {
                    const child = parent.children[childKey];
                    leafColumns.push(...flattenToLeafColumns(child as ColumnHierarchyNode));
                });

                const totalLeafCount = leafColumns.length;

                // Apply formatting to column header
                const headerKey = `header-${parent.key}`;
                const isSelected = selectedCell === headerKey;
                const headerStyle = cellFormatting?.formats?.[headerKey]?.styleConfig;

                // Build dynamic inline styles - use cellSizing first, then columnWidths
                const customWidth = cellSizing?.columnWidths[parent.key] || columnWidths[parent.key];
                const inlineStyle: React.CSSProperties = {
                    width: customWidth || 120,
                    minWidth: customWidth || 120
                };
                if (headerStyle) {
                    if (headerStyle.fontFamily) inlineStyle.fontFamily = headerStyle.fontFamily;
                    if (headerStyle.fontSize) inlineStyle.fontSize = `${headerStyle.fontSize}px`;
                    if (headerStyle.fontWeight) inlineStyle.fontWeight = headerStyle.fontWeight;
                    if (headerStyle.fontStyle) inlineStyle.fontStyle = headerStyle.fontStyle;
                    if (headerStyle.textDecoration) inlineStyle.textDecoration = headerStyle.textDecoration;
                    if (headerStyle.textColor !== undefined) inlineStyle.color = headerStyle.textColor;
                    if (headerStyle.backgroundColor !== undefined) inlineStyle.backgroundColor = headerStyle.backgroundColor;
                    if (headerStyle.borderTop) inlineStyle.borderTopStyle = headerStyle.borderStyle;
                    if (headerStyle.borderRight) inlineStyle.borderRightStyle = headerStyle.borderStyle;
                    if (headerStyle.borderBottom) inlineStyle.borderBottomStyle = headerStyle.borderStyle;
                    if (headerStyle.borderLeft) inlineStyle.borderLeftStyle = headerStyle.borderStyle;
                    if (headerStyle.borderStyle !== 'none' && (headerStyle.borderTop || headerStyle.borderRight || headerStyle.borderBottom || headerStyle.borderLeft)) {
                        inlineStyle.borderWidth = `${headerStyle.borderWidth || 1}px`;
                    }
                    if (headerStyle.borderColor !== undefined && (headerStyle.borderTop || headerStyle.borderRight || headerStyle.borderBottom || headerStyle.borderLeft)) {
                        inlineStyle.borderColor = headerStyle.borderColor;
                    }
                    if (headerStyle.textAlign) inlineStyle.textAlign = headerStyle.textAlign;
                    if (headerStyle.verticalAlign) inlineStyle.verticalAlign = headerStyle.verticalAlign;
                }

                return (
                    <th
                        key={parent.key}
                        colSpan={totalLeafCount}
                        onClick={() => onHeaderClick && onHeaderClick(headerKey)}
                        onContextMenu={(e) => onHeaderContextMenu && onHeaderContextMenu(e, headerKey, 'column')}
                        className={`relative px-4 py-3 text-left font-semibold text-gray-700 border-b border-r border-gray-200 sticky top-0 z-10 text-sm transition-colors duration-200 bg-gray-50 hover:bg-gray-100 border-b border-gray-200 align-bottom min-w-[120px] transition-all duration-200 bg-gray-50 max-md:px-3 max-md:py-2 max-md:text-xs select-none cursor-pointer ${isSelected ? 'ring-2 ring-blue-500 ring-inset bg-blue-50' : ''
                            }`}
                        style={inlineStyle}
                    >
                        <div className="flex items-center justify-between gap-2 px-2 py-2 font-medium text-gray-700 text-sm transition-all duration-200 hover:bg-gray-200 hover:rounded focus:outline-2 focus:outline-blue-500 focus:outline-offset-2">
                            <div className="flex items-center gap-2">
                                {getColumnExpandIcon(parent)}
                                <span style={{ color: inlineStyle.color }} className="truncate font-medium text-gray-900">
                                    {parent.allMember ? 'Grand Total' : parent.value}
                                </span>
                            </div>
                            {getSortIcon(parent.key, parent.value, parent.children && Object.keys(parent.children).length > 0)}
                        </div>
                        {/* Resize handle */}
                        <div
                            className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-500 transition-colors"
                            onMouseDown={(e) => handleMouseDown(parent.key, e)}
                        />
                    </th>
                );
            })}
        </tr>
    );
    headerRows.push(topLevelRow);

    // Generate additional rows for deeper levels
    for (let level = 1; level <= maxDepth; level++) {
        const levelRow = (
            <tr key={`header-row-${level}`}>
                {renderHierarchicalColumns(hierarchicalColumns).flatMap(parent => {
                    if (parent.level !== 0) return [];
                    if (parent.children && Object.keys(parent.children).length > 0) {
                        return Object.keys(parent.children).map(childKey => {
                            const child = parent.children[childKey];
                            if (child?.level === level) {
                                // Calculate leaf count for this child
                                const flattenToLeafColumns = (column: ColumnHierarchyNode) => {
                                    if (!column.children || Object.keys(column.children).length === 0) {
                                        return [column];
                                    } else {
                                        const leafColumns: ColumnHierarchyNode[] = [];
                                        Object.keys(column.children).forEach(grandChildKey => {
                                            const grandChild = column.children[grandChildKey];
                                            leafColumns.push(...flattenToLeafColumns(grandChild as ColumnHierarchyNode));
                                        });
                                        return leafColumns;
                                    }
                                };
                                const leafCount = flattenToLeafColumns(child).length;
                                const childKey = `${parent.key}-${child?.key}`;

                                // Apply formatting to child column header
                                const headerKey = `header-${childKey}`;
                                const isSelected = selectedCell === headerKey;
                                const headerStyle = cellFormatting?.formats?.[headerKey]?.styleConfig;

                                // Build dynamic inline styles - use cellSizing first, then columnWidths
                                const customWidth = cellSizing?.columnWidths[childKey] || columnWidths[childKey];
                                const inlineStyle: React.CSSProperties = {
                                    width: customWidth || 120,
                                    minWidth: customWidth || 120
                                };
                                if (headerStyle) {
                                    if (headerStyle.fontFamily) inlineStyle.fontFamily = headerStyle.fontFamily;
                                    if (headerStyle.fontSize) inlineStyle.fontSize = `${headerStyle.fontSize}px`;
                                    if (headerStyle.fontWeight) inlineStyle.fontWeight = headerStyle.fontWeight;
                                    if (headerStyle.fontStyle) inlineStyle.fontStyle = headerStyle.fontStyle;
                                    if (headerStyle.textDecoration) inlineStyle.textDecoration = headerStyle.textDecoration;
                                    if (headerStyle.textColor !== undefined) inlineStyle.color = headerStyle.textColor;
                                    if (headerStyle.backgroundColor !== undefined) inlineStyle.backgroundColor = headerStyle.backgroundColor;
                                    if (headerStyle.borderTop) inlineStyle.borderTopStyle = headerStyle.borderStyle;
                                    if (headerStyle.borderRight) inlineStyle.borderRightStyle = headerStyle.borderStyle;
                                    if (headerStyle.borderBottom) inlineStyle.borderBottomStyle = headerStyle.borderStyle;
                                    if (headerStyle.borderLeft) inlineStyle.borderLeftStyle = headerStyle.borderStyle;
                                    if (headerStyle.borderStyle !== 'none' && (headerStyle.borderTop || headerStyle.borderRight || headerStyle.borderBottom || headerStyle.borderLeft)) {
                                        inlineStyle.borderWidth = `${headerStyle.borderWidth || 1}px`;
                                    }
                                    if (headerStyle.borderColor !== undefined && (headerStyle.borderTop || headerStyle.borderRight || headerStyle.borderBottom || headerStyle.borderLeft)) {
                                        inlineStyle.borderColor = headerStyle.borderColor;
                                    }
                                    if (headerStyle.textAlign) inlineStyle.textAlign = headerStyle.textAlign;
                                    if (headerStyle.verticalAlign) inlineStyle.verticalAlign = headerStyle.verticalAlign;
                                }

                                return (
                                    <th
                                        key={childKey}
                                        id={childKey}
                                        colSpan={leafCount}
                                        onClick={() => onHeaderClick && onHeaderClick(headerKey)}
                                        onContextMenu={(e) => onHeaderContextMenu && onHeaderContextMenu(e, headerKey, 'column')}
                                        className={`relative px-4 py-3 text-left font-semibold text-gray-700 border-b border-r border-gray-200 sticky top-0 z-10 text-sm transition-colors duration-200 bg-gray-50 hover:bg-gray-100 border-b border-gray-200 align-bottom min-w-[120px] transition-all duration-200 bg-gray-50 max-md:px-3 max-md:py-2 max-md:text-xs select-none cursor-pointer ${isSelected ? 'ring-2 ring-blue-500 ring-inset bg-blue-50' : ''
                                            }`}
                                        style={inlineStyle}
                                    >
                                        <div className="flex items-center justify-between gap-2 px-2 py-2 font-medium text-gray-700 text-sm transition-all duration-200 hover:bg-gray-200 hover:rounded focus:outline-2 focus:outline-blue-500 focus:outline-offset-2">
                                            <div className="flex items-center gap-2">
                                                {getColumnExpandIcon(child)}
                                                <span className="truncate">{child?.key}</span>
                                            </div>
                                            {getSortIcon(childKey, child?.key || '', child.children && Object.keys(child.children).length > 0)}
                                        </div>
                                        {/* Resize handle */}
                                        <div
                                            className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-500 transition-colors"
                                            onMouseDown={(e) => handleMouseDown(childKey, e)}
                                        />
                                    </th>
                                );
                            } else if (child && child.level < level && child.children && Object.keys(child.children).length > 0) {
                                // This child has deeper levels, render its children recursively
                                return renderNestedChildren(child, level, parent.key, childKey, getSortIcon, getColumnExpandIcon, sortConfig);
                            } else {
                                // Placeholder for alignment - calculate how many leaf columns this should span
                                const flattenToLeafColumns = (column: ColumnHierarchyNode) => {
                                    if (!column.children || Object.keys(column.children).length === 0) {
                                        return [column];
                                    } else {
                                        const leafColumns: ColumnHierarchyNode[] = [];
                                        Object.keys(column.children).forEach(grandChildKey => {
                                            const grandChild = column.children[grandChildKey];
                                            leafColumns.push(...flattenToLeafColumns(grandChild as ColumnHierarchyNode));
                                        });
                                        return leafColumns;
                                    }
                                };
                                const spanCount = flattenToLeafColumns(child as ColumnHierarchyNode).length;
                                return <th key={`${parent.key}-${childKey}-placeholder`} id={`${parent.key}-${childKey}-placeholder`} className="px-4 py-3 text-left font-semibold text-gray-700 border-b border-r border-gray-200 sticky top-0 z-10 text-sm transition-colors duration-200 bg-gray-50 hover:bg-gray-100 border-b border-gray-200 align-bottom min-w-[120px] transition-all duration-200 bg-gray-50 max-md:px-3 max-md:py-2 max-md:text-xs" colSpan={spanCount}></th>;
                            }
                        });
                    } else {
                        // Placeholder for columns without children
                        return [<th key={`${parent.key}-placeholder`} id={`${parent.key}-placeholder`} className="px-4 py-3 text-left font-semibold text-gray-700 border-b border-r border-gray-200 sticky top-0 z-10 text-sm transition-colors duration-200 bg-gray-50 hover:bg-gray-100 border-b border-gray-200 align-bottom min-w-[120px] transition-all duration-200 bg-gray-50 max-md:px-3 max-md:py-2 max-md:text-xs" colSpan={1}></th>];
                    }
                })}
            </tr>
        );
        headerRows.push(levelRow);
    }

    return <>{headerRows}</>;
};

export default PivotTableHeader;
