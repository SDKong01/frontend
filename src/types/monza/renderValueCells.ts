// RenderValueCells Component Types

import { ColumnHierarchyNode, HierarchyNode } from './customPivotTable';
import { CellSizingCollection } from '../cellFormatting';

// Comparison class types
export type ComparisonClass = 'increased' | 'decreased' | 'no-change';

export type GetComparisonClassFunction = (value: string | number | undefined, prevValue: string | number | undefined) => ComparisonClass;

export interface SiblingNode {
    value: string | number;
    path: string[];
    key?: string;
}

export type GetSiblingsByValueFunction = (
    node: Record<string, unknown>,
    targetValue: string,
    targetPath: string[]
) => SiblingNode[] | null;

// Component props interface
export interface RenderValueCellsProps {
  columns: ColumnHierarchyNode[];
  item: HierarchyNode;
  formatValue: (value: string | number | undefined, cellKey?: string) => string | number;
  showComparison?: boolean;
  onCellContextMenu?: (event: React.MouseEvent, rowKey: string, columnKey: string) => void;
  onCellClick?: (cellKey: string) => void;
  selectedCell?: string | null;
  cellFormatting?: any;
  cellSizing?: CellSizingCollection;
}

// Internal state and variables types
export interface RenderValueCellsState {
    renderedPaths: Set<string>;
    totalKeys: string[];
    cells: React.ReactElement[];
}

// Cell rendering result type
export interface CellRenderResult {
    key: string;
    className: string;
    value: string | number;
    comparisonClass: string;
    showTrend: boolean;
}

// Export all types for use in the component
export type {
    ColumnHierarchyNode,
    HierarchyNode,
    RowDataItem
} from './customPivotTable';
