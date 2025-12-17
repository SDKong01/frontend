// CustomPivotTable Component Types

import { SortConfig } from "../utils";

// Base types
export type DrillDownType = 'row' | 'column';
export type FieldType = 'dimension' | 'measure' | 'string' | 'xsd:string';
export type TargetArea = 'filters' | 'rows' | 'columns' | 'values';

// Chart data types
export interface ChartDataItem {
    label: string;
    value: number;
}

export interface ChartProps {
    data: ChartDataItem[];
    title: string;
}

// Hierarchy and data structures
export interface HierarchyLevel {
    level: number;
    members: string[];
}

export interface DrillDownDetails {
    name: string;
    hierarchy: HierarchyLevel[];
    type: DrillDownType;
}

export interface ItemTotals {
    [key: string]: {
        key: string;
        value: number;
        children?: ItemTotals;
    };
}

export interface HierarchyNode {
    value: string;
    level: number;
    originalLevel: number;
    field: string;
    parentDimension?: string;
    name: string;
    children: Record<string, HierarchyNode>;
    data: RowDataItem[];
    totals: ItemTotals;
    isExpanded: boolean;
    hasChildren: boolean;
    path?: string[];
    key?: string;
    isLeaf?: boolean;
    caption?: string;
    isDrillDown?: boolean;
    mdxData?: {
        path: string[];
        level: number;
    };
}

export interface ColumnHierarchyNode {
    key: string;
    allMember: boolean;
    value: string;
    level: number;
    field: string;
    children: Record<string, ColumnHierarchyNode>;
    data: RowDataItem[];
    path: string[];
    isLeaf: boolean;
    parentDimension?: string;
    hasChildren?: boolean;
    mdxData?: {
        path: string[];
        level: number;
    };
    isMeasures: boolean;
}

export interface RowDataItem {
    path: RowPath[];
    value: number;
    column: string;
    rowKey?: string;
}

export interface RowPath {
    field: string;
    level: number;
    value: string;
    parentDimension: string;
    originalLevel: number | null | undefined;
}

export interface HierarchyTotal {
    path: RowPath[];
    value: number;
    column: string;
    columnPath: RowPath[];
    level: number;
    parentDimension?: string;
}

export interface TreeNode {
    key: string;
    allMember: boolean;
    uniqueKey: string;
    children: TreeNode[];
    hasChildren: boolean;
}

// Pivot data result
export interface PivotDataResult {
    hierarchicalData: HierarchyNode[];
    uniqueColumns: string[];
    hierarchicalColumns: ColumnHierarchyNode[];
    hierarchicalRows: Record<string, HierarchyNode>;
    grouped: Record<string, HierarchyNode>;
    grandTotals: HierarchyNode | null;
    columnGrouped: Record<string, ColumnHierarchyNode>;
}

export interface GrandTotals {
    totals: Record<string, {
        value: number;
        children?: Record<string, {
            value: number;
        }>;
    }>;
}
// Event types
export interface DragEvent extends React.DragEvent<HTMLDivElement> {
    dataTransfer: DataTransfer;
}

export interface ClickEvent extends React.MouseEvent<HTMLSpanElement> {
    stopPropagation: () => void;
}

// Function return types
export type FlattenResult<T> = T[];
export type RenderResult = React.ReactElement | React.ReactElement[] | null;
export type LoadingState = Set<string>;
export type LoadingStateUpdater = (prev: LoadingState) => LoadingState;

export type RenderNestedChildrenFn = (
    node: ColumnHierarchyNode,
    targetLevel: number,
    parentKey: string,
    childKey: string,
    getSortIcon: (columnKey: string, parentKey: string) => React.ReactNode,
    getColumnExpandIcon?: (item: ColumnHierarchyNode) => React.ReactNode, sortConfig?: SortConfig | null,
    onSort?: (key: string) => void,
) => React.ReactNode;