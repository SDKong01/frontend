import React, { useState, useCallback } from 'react';
import { formatNumber, FORMAT_PRESETS, NumberFormatConfig } from '@/utilities/numberFormatter';
import { useConnection } from '@/contexts/monza';
import { CustomPivotTableProps } from '@/types/monza/utils';
import { HierarchyNode, ColumnHierarchyNode, RenderResult, PivotDataResult } from '@/types/monza/customPivotTable';
import { CellFormattingCollection, ContextMenuState, CellIdentifier, CellSizingCollection } from '@/types/cellFormatting';

// Import our extracted components and hooks
import PivotTableControls from './PivotTableControls';
import PivotTableView from './PivotTableView';
import CellContextMenu from '@/components/dialogs/CellContextMenu';
import FormatCellsDialog from '@/components/dialogs/FormatCellsDialog';
import CellSizeDialog from '@/components/dialogs/CellSizeDialog';
// import DateVariableSelector from '@/components/dialogs/DateVariableSelector';
import { QuickSummaryWidget } from './QuickSummaryWidget';
import { PivotSummaryDashboard } from './PivotSummaryDashboard';
import {
    usePivotData,
    useHierarchyManagement,
    useChartData,
    useSearch,
    useSorting,
    useClickHandlers,
    useIconRenderers,
    usePivotSummary
} from '../hooks';
import { renderHierarchicalRows, renderHierarchicalColumns, renderNestedChildren, getRowIndentation } from '../utils/hierarchyUtils';
import { SortConfig } from '@/types/utils';

const CustomPivotTable = ({
    data,
    fields,
    selectedRows = [],
    selectedColumns = [],
    selectedValues = [],
    dynamicColumns = [],
    cubeInfo,
    onDrillDownUpdate = () => { },
    setLoadingRowDrillDown = () => { },
    loadingRowDrillDown,
    setLoadingColumnDrillDown = () => { },
    loadingColumnDrillDown,
    selectedFilters,
    filterValues,
    onOpenFilter,
    onResetFilters,
    // onLoadDimensionMembers,
    // onApplyDateFilter,
    onCellFormattingChange,
    // Summary props
    showSummary = false,
    summaryMode = 'compact',
    summaryConfig
}: CustomPivotTableProps) => {
    const { selectedConnection } = useConnection();
    const [viewMode] = useState('table'); // 'table', 'pie', 'bar'
    const [showComparison, setShowComparison] = useState(false); // Toggle for comparison feature
    const [isSummaryVisible, setIsSummaryVisible] = React.useState(true); // Toggle for summary visibility

    // New state for tracking selected columns for MDX query generation
    const [, setSelectedColumnsForQuery] = useState(new Set());

    // Search and filter state
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    // Global number format state
    const [numberFormat, setNumberFormat] = useState<string>('general');
    const [numberFormatConfig, setNumberFormatConfig] = useState<Partial<NumberFormatConfig>>({});

    // Cell-specific formatting state
    const [cellFormatting, setCellFormatting] = useState<CellFormattingCollection>({
        formats: {},
        globalFormat: undefined
    });

    // Context menu state
    const [contextMenu, setContextMenu] = useState<ContextMenuState>({
        isOpen: false,
        x: 0,
        y: 0,
        cellIdentifier: null
    });

    // State for format dialog
    const [showCellFormatDialog, setShowCellFormatDialog] = useState(false);
    const [selectedCellForFormat, setSelectedCellForFormat] = useState<CellIdentifier | null>(null);

    // State for cell sizing
    const [cellSizing, setCellSizing] = useState<CellSizingCollection>({
        rowHeights: {},
        columnWidths: {}
    });
    const [showCellSizeDialog, setShowCellSizeDialog] = useState(false);
    const [selectedCellForSize, setSelectedCellForSize] = useState<CellIdentifier | null>(null);

    // State for date variable selector
    const [showDateSelector, setShowDateSelector] = useState(false);

    // Selected cell state for highlighting
    const [selectedCell, setSelectedCell] = useState<string | null>(null);

    // Sorting state
    const [sortConfig, setSortConfig] = useState<SortConfig | null>(null);

    // Reset sorting when data changes (e.g., drill-down operations)
    React.useEffect(() => {
        setSortConfig(null);
    }, [data, selectedRows, selectedColumns, selectedValues]);

    // Use our custom hooks
    const { rows, columns, values, getTopLevelName } = useHierarchyManagement({
        selectedRows,
        selectedColumns,
        selectedValues,
        fields,
        cubeInfo
    });

    const pivotData = usePivotData({
        data,
        rows,
        columns,
        values,
        dynamicColumns,
        selectedRows,
        selectedColumns,
        cubeInfo
    });

    const chartData = useChartData(pivotData);

    // Use custom hooks for search and sorting
    const filteredPivotData = useSearch(pivotData, searchTerm);

    const sortedPivotData = useSorting(filteredPivotData, sortConfig);

    // Generate summary if enabled (use filtered data, not sorted, to avoid type issues)
    const summary = usePivotSummary({
        pivotData: filteredPivotData,
        config: summaryConfig || {
            topN: 10,
            enablePeriodComparison: true,
            generateInsights: true,
            detectChallenges: true,
            significantChangeThreshold: 5
        },
        enabled: showSummary
    });

    // Format value function with selected format (supports cell-specific formatting)
    const formatValue = (value: string | number | undefined, cellKey?: string): string | number => {
        // Handle non-numeric values
        if (value === undefined || value === null || value === '') {
            return '';
        }

        // Convert to number if it's a string
        const numValue = typeof value === 'number' ? value : parseFloat(String(value));

        // If it's not a valid number, return as-is
        if (isNaN(numValue)) {
            return String(value);
        }

        // Priority: Cell-specific format > Global format > Preset
        let formatConfig: Partial<NumberFormatConfig>;

        if (cellKey && cellFormatting.formats[cellKey]) {
            // Use cell-specific format
            formatConfig = cellFormatting.formats[cellKey].formatConfig;
        } else if (numberFormatConfig && numberFormatConfig.type) {
            // Use global format
            formatConfig = numberFormatConfig;
        } else {
            // Use preset
            formatConfig = FORMAT_PRESETS[numberFormat] || FORMAT_PRESETS.general;
        }
        
        return formatNumber(numValue, formatConfig);
    };

    // Handle right-click on cell
    const handleCellContextMenu = useCallback((
        event: React.MouseEvent,
        rowKey: string,
        columnKey: string
    ) => {
        event.preventDefault();
        event.stopPropagation();

        const cellKey = `${rowKey}-${columnKey}`;
        
        setContextMenu({
            isOpen: true,
            x: event.clientX,
            y: event.clientY,
            cellIdentifier: { rowKey, columnKey, cellKey }
        });
    }, []);

    // Handle format cell from context menu
    const handleFormatCellClick = useCallback(() => {
        if (contextMenu.cellIdentifier) {
            setSelectedCellForFormat(contextMenu.cellIdentifier);
            setShowCellFormatDialog(true);
        }
    }, [contextMenu]);

    // Handle clear format
    const handleClearCellFormat = useCallback(() => {
        if (contextMenu.cellIdentifier) {
            const newFormatting = {
                ...cellFormatting,
                formats: { ...cellFormatting.formats }
            };
            delete newFormatting.formats[contextMenu.cellIdentifier.cellKey];
            
            setCellFormatting(newFormatting);
            
            // Notify parent component of formatting change (for API saving)
            if (onCellFormattingChange) {
                onCellFormattingChange(newFormatting);
            }
        }
    }, [contextMenu, cellFormatting, onCellFormattingChange]);

    // Get cell type for size dialog (row, column, or cell)
    const getCellTypeForSizing = useCallback((identifier: CellIdentifier | null): 'row' | 'column' | 'cell' => {
        if (!identifier) return 'cell';
        // If columnKey is 'row' or 'column', it's a header
        if (identifier.columnKey === 'row') return 'row';
        if (identifier.columnKey === 'column') return 'column';
        return 'cell';
    }, []);

    // Handle cell size click from context menu
    const handleCellSizeClick = useCallback(() => {
        if (contextMenu.cellIdentifier) {
            setSelectedCellForSize(contextMenu.cellIdentifier);
            setShowCellSizeDialog(true);
        }
    }, [contextMenu]);

    // Handle apply cell size
    const handleApplyCellSize = useCallback((width?: number, height?: number) => {
        if (selectedCellForSize) {
            const newSizing = {
                ...cellSizing,
                rowHeights: { ...cellSizing.rowHeights },
                columnWidths: { ...cellSizing.columnWidths }
            };

            // Extract actual row/column keys from header keys
            // For row headers: "header-row-XXX" -> "XXX"
            // For column headers: "header-XXX" -> "XXX"
            const cellType = getCellTypeForSizing(selectedCellForSize);
            
            let actualRowKey = selectedCellForSize.rowKey;
            let actualColumnKey = selectedCellForSize.columnKey;
            
            if (cellType === 'row') {
                // Extract row key from "header-row-XXX" or similar
                actualRowKey = selectedCellForSize.rowKey.replace(/^header-row-/, '').replace(/^header-/, '');
            } else if (cellType === 'column') {
                // Extract column key from "header-XXX"
                actualColumnKey = selectedCellForSize.rowKey.replace(/^header-/, '');
            }

            // Update row height if provided
            if (height !== undefined) {
                newSizing.rowHeights[actualRowKey] = height;
            } else {
                delete newSizing.rowHeights[actualRowKey];
            }

            // Update column width if provided
            if (width !== undefined) {
                newSizing.columnWidths[actualColumnKey] = width;
            } else {
                delete newSizing.columnWidths[actualColumnKey];
            }

            setCellSizing(newSizing);
        }
        setShowCellSizeDialog(false);
        setSelectedCellForSize(null);
    }, [selectedCellForSize, cellSizing, getCellTypeForSizing]);

    // Handle cell click for highlighting
    const handleCellClick = useCallback((cellKey: string) => {
        setSelectedCell(cellKey);
    }, []);

    // Handle right-click on header (row or column)
    const handleHeaderContextMenu = useCallback((
        event: React.MouseEvent,
        headerKey: string,
        headerType: 'row' | 'column'
    ) => {
        event.preventDefault();
        event.stopPropagation();

        // For headers, we use the headerKey directly as the cellKey
        const cellKey = headerKey;
        
        setContextMenu({
            isOpen: true,
            x: event.clientX,
            y: event.clientY,
            cellIdentifier: { rowKey: headerKey, columnKey: headerType, cellKey }
        });
    }, []);

    // Handle header click for highlighting
    const handleHeaderClick = useCallback((headerKey: string) => {
        setSelectedCell(headerKey);
    }, []);

    // Get actual cell value for format dialog sample
    const getCellValue = useCallback((rowKey: string, columnKey: string): string | number => {
        // Try to find the cell value from the pivot data
        // This is a simplified approach - you may need to adjust based on your data structure
        try {
            const hierarchicalRows = sortedPivotData?.hierarchicalRows;
            if (hierarchicalRows && typeof hierarchicalRows === 'object' && !Array.isArray(hierarchicalRows)) {
                const row = hierarchicalRows[rowKey as keyof typeof hierarchicalRows];
                if (row && 'totals' in row && row.totals) {
                    const cellValue = row.totals[columnKey as keyof typeof row.totals];
                    if (cellValue !== undefined && cellValue !== null) {
                        return typeof cellValue === 'object' && cellValue !== null && 'value' in cellValue 
                            ? (cellValue as { value: string | number }).value 
                            : cellValue as string | number;
                    }
                }
            }
        } catch (error) {
            console.warn('Error getting cell value:', error);
        }
        return 1234.56; // Default fallback
    }, [sortedPivotData]);

    // Handle apply cell-specific format
    const handleApplyCellFormat = useCallback((formatKey: string, config: Partial<NumberFormatConfig>, styleConfig?: any) => {
        if (selectedCellForFormat) {
            const newFormatting = {
                ...cellFormatting,
                formats: {
                    ...cellFormatting.formats,
                    [selectedCellForFormat.cellKey]: {
                        cellKey: selectedCellForFormat.cellKey,
                        formatConfig: config,
                        formatKey: formatKey,
                        styleConfig: styleConfig,
                        appliedAt: new Date().toISOString()
                    }
                }
            };
            
            setCellFormatting(newFormatting);
            
            // Notify parent component of formatting change (for API saving)
            if (onCellFormattingChange) {
                onCellFormattingChange(newFormatting);
            }
        }
        setShowCellFormatDialog(false);
        setSelectedCellForFormat(null);
    }, [selectedCellForFormat, cellFormatting, onCellFormattingChange]);

    // Use custom hooks for click handlers
    const { handleColumnClick, handleRowClick, isAnyColumnLoading, handleSort } = useClickHandlers({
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
    });

    // Use custom hooks for icon renderers
    const { getExpandIcon, getColumnExpandIcon, getSortIcon: getSortIconBase } = useIconRenderers({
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
    });

    // Wrapper for getSortIcon that includes the handleSort function
    const getSortIcon = (columnKey: string, parentKey: string, isParent?: boolean) => {
        return getSortIconBase(columnKey, parentKey, handleSort, isParent);
    };

    // Helper function to recursively render nested column children with expand icons
    const renderNestedChildrenWithIcons = (node: ColumnHierarchyNode, targetLevel: number, parentKey: string, childKey: string): RenderResult => {
        return renderNestedChildren(node, targetLevel, parentKey, childKey, getSortIcon, getColumnExpandIcon, sortConfig) as RenderResult;
    };

    // Wrapper functions to maintain exact same behavior
    const renderHierarchicalRowsWrapper = (node: Record<string, HierarchyNode>, level?: number, parentPath?: string[], parentDimension?: string, parentOriginalPath?: string[]) => {
        return renderHierarchicalRows(node, level || 0, parentPath || [], parentOriginalPath || [], cubeInfo);
    };

    const renderHierarchicalColumnsWrapper = (columns: ColumnHierarchyNode[]) => {
        return renderHierarchicalColumns(columns);
    };

    return (
        <div className="font-sans max-w-full my-5 rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm">
            {/* Header with Summary Toggle */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Pivot Table</h3>
                {showSummary && summary && (
                    <button
                        onClick={() => setIsSummaryVisible(!isSummaryVisible)}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 border text-gray-700  rounded-lg transition-colors cursor-pointer ${isSummaryVisible ? 'bg-green-100 border-green-300' : 'hover:border-green-300 hover:bg-green-100  border-gray-300'}`}
                    >
                        {isSummaryVisible ? (
                            <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                </svg>
                                Hide Summary
                            </>
                        ) : (
                            <>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                                Show Summary
                            </>
                        )}
                    </button>
                )}
            </div>

            {/* Summary Section - Displayed at TOP when visible */}
            {showSummary && summary && isSummaryVisible && (
                <div className="border-b border-gray-200 bg-gray-50 p-4">
                    {summaryMode === 'compact' ? (
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Summary</h3>
                            <QuickSummaryWidget summary={summary} compact={false} />
                        </div>
                    ) : (
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Summary & Insights</h3>
                            <PivotSummaryDashboard 
                                summary={summary}
                                showInsights={true}
                                showChallenges={true}
                                showTopN={true}
                                showComparisons={true}
                            />
                        </div>
                    )}
                </div>
            )}

            <PivotTableControls
                showComparison={showComparison}
                setShowComparison={setShowComparison}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                showFilters={showFilters}
                setShowFilters={setShowFilters}
                selectedFilters={selectedFilters || []}
                filterValues={filterValues || {}}
                onOpenFilter={onOpenFilter ? (field: { name: string; caption: string }) => onOpenFilter(field as any) : undefined}
                onResetFilters={onResetFilters}
                showFilterButton={!!selectedFilters && !!onOpenFilter}
                numberFormat={numberFormat}
                setNumberFormat={setNumberFormat}
                numberFormatConfig={numberFormatConfig}
                setNumberFormatConfig={setNumberFormatConfig}
                // onOpenDateSelector={onLoadDimensionMembers && onApplyDateFilter ? () => setShowDateSelector(true) : undefined}
            />

            <div className="overflow-x-auto max-h-[600px] overflow-y-auto p-4 bg-white scrollbar-thin scrollbar-track-gray-100 scrollbar-thumb-gray-300 hover:scrollbar-thumb-gray-400">
                <PivotTableView
                    viewMode={viewMode}
                    pivotData={sortedPivotData as PivotDataResult}
                    showComparison={showComparison}
                    getColumnExpandIcon={getColumnExpandIcon}
                    getExpandIcon={getExpandIcon}
                    getRowIndentation={getRowIndentation}
                    formatValue={formatValue}
                    renderNestedChildren={renderNestedChildrenWithIcons}
                    renderHierarchicalRows={renderHierarchicalRowsWrapper}
                    renderHierarchicalColumns={renderHierarchicalColumnsWrapper}
                    chartData={chartData}
                    sortConfig={sortConfig}
                    getSortIcon={getSortIcon}
                    onCellContextMenu={handleCellContextMenu}
                    onCellClick={handleCellClick}
                    onHeaderContextMenu={handleHeaderContextMenu}
                    onHeaderClick={handleHeaderClick}
                    selectedCell={selectedCell}
                    cellFormatting={cellFormatting}
                    cellSizing={cellSizing}
                    isRowVisible={!(values.length > 1 && selectedRows.length === 0 || (selectedRows.length === 0 && selectedColumns.length === 0))}
                />  
            </div>

            {/* Cell Context Menu */}
            {contextMenu.isOpen && (
                <CellContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    onClose={() => setContextMenu(prev => ({ ...prev, isOpen: false }))}
                    onFormatCell={handleFormatCellClick}
                    onCellSize={handleCellSizeClick}
                    onClearFormat={handleClearCellFormat}
                    hasFormat={contextMenu.cellIdentifier ? !!cellFormatting.formats[contextMenu.cellIdentifier.cellKey] : false}
                />
            )}

            {/* Cell-Specific Format Dialog */}
            {showCellFormatDialog && selectedCellForFormat && (
                <FormatCellsDialog
                    isOpen={showCellFormatDialog}
                    onClose={() => {
                        setShowCellFormatDialog(false);
                        setSelectedCellForFormat(null);
                    }}
                    currentFormat={cellFormatting.formats[selectedCellForFormat.cellKey]?.formatKey || 'general'}
                    currentFormatConfig={cellFormatting.formats[selectedCellForFormat.cellKey]?.formatConfig}
                    currentStyleConfig={cellFormatting.formats[selectedCellForFormat.cellKey]?.styleConfig}
                    onApply={handleApplyCellFormat}
                    sampleValue={getCellValue(selectedCellForFormat.rowKey, selectedCellForFormat.columnKey)}
                />
            )}

            {/* Cell Size Dialog */}
            {showCellSizeDialog && selectedCellForSize && (
                <CellSizeDialog
                    isOpen={showCellSizeDialog}
                    onClose={() => {
                        setShowCellSizeDialog(false);
                        setSelectedCellForSize(null);
                    }}
                    onApply={handleApplyCellSize}
                    currentWidth={cellSizing.columnWidths[selectedCellForSize.columnKey]}
                    currentHeight={cellSizing.rowHeights[selectedCellForSize.rowKey]}
                    cellType={getCellTypeForSizing(selectedCellForSize)}
                    cellLabel={`${selectedCellForSize.rowKey} - ${selectedCellForSize.columnKey}`}
                />
            )}

            {/* Date Variable Selector Dialog */}
            {/* {showDateSelector && onLoadDimensionMembers && onApplyDateFilter && (
                <DateVariableSelector
                    isOpen={showDateSelector}
                    onClose={() => setShowDateSelector(false)}
                    data={data}
                    selectedRows={selectedRows}
                    selectedColumns={selectedColumns}
                    onApplyDateFilter={(dimensionName, filteredMembers) => {
                        onApplyDateFilter(dimensionName, filteredMembers);
                        setShowDateSelector(false);
                    }}
                    onLoadDimensionMembers={async (dimensionName) => {
                        return await onLoadDimensionMembers(dimensionName);
                    }}
                />
            )} */}

        </div>
    );
};

export default CustomPivotTable;
