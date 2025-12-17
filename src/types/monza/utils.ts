// Types for utility functions

// import { HierarchyNode } from "./customPivotTable";
import { FieldInfo, XMLFieldInfo, calculatedMember } from "./dynamicXmlaService";

// Query Optimizer Types
export interface QueryOptimizerAnalysis {
  complexity: 'low' | 'medium' | 'high';
  suggestions: string[];
  estimatedTime: string;
  warnings: string[];
}

export interface QueryBreakdown {
  name: string;
  query: string;
  description: string;
}

export interface TimeoutRecommendations {
  immediate: string[];
  medium: string[];
  long: string[];
}

// XML Parser Types
export interface ParsedField {
  parent: string | null;
  grandParent: string | null;
  name: string;
  sqlField: string;
  type: string;
  originalName: string;
}

export interface HierarchyInfo {
  name: string;
  caption: string;
  uniqueName: string;
  displayFolder: string;
  origin: string;
  cardinality: number;
  defaultMember: string;
  allMember: string;
}

export interface LevelInfo {
  name: string;
  caption: string;
  number: number;
  cardinality: number;
  type: string;
}

export interface HierarchyMetadata {
  dimension: string;
  hierarchy: string;
  fields: Array<{
    name: string;
    level: string;
    field: ParsedField;
  }>;
  levels: string[];
}

export interface LevelMetadata {
  name: string;
  number: number;
  dimension?: string;
  hierarchy?: string;
}

export interface ParsedRowData {
  [key: string]: string | number | boolean | Record<string, unknown> | undefined | ParsedRowData;
  value?: string | number | boolean | Record<string, unknown> | undefined;
  name?: string;
  key?: string;
  children?: Record<string, ParsedRowData>;
  _levels?: Record<string, string>;
  _isGrandTotal?: boolean;
}

export interface NodeMap {
  [key: string]: string | number | boolean | Record<string, unknown> | undefined | NodeMap;
  value?: string | number | boolean | Record<string, unknown> | undefined;
  name?: string;
  key?: string;
  children?: Record<string, NodeMap>;
  allMember?: boolean;
  label?: string;
}

export interface DynamicColumn {
  key: string;
  children: DynamicColumn[];
  hasChildren: boolean;
  allMember?: boolean;
  uniqueKey?: string;
}

export interface DimensionAndMember {
  dimension: string;
  member: string;
}

export interface ColumnNameInfo {
  name: string;
  parent: string | null;
  grandParent: string | null;
}

// Filter System Types
export interface HierarchicalValue {
  key?: string;
  children?: HierarchicalValue[];
}

export interface FilterValue {
  key: string;
  value: string[];
}

export interface FilterState {
  values: HierarchicalValue[];
  exclude: boolean;
  fieldLocation: 'rows' | 'columns' | null;
}

export interface FilterValues {
  [fieldName: string]: FilterState;
}

export interface AvailableFilterValues {
  [fieldName: string]: FilterValue[];
}

// LocalStorage Reset Types
export interface LocalStorageHealthResult {
  [key: string]: string;
}

export interface LocalStorageUtils {
  clearCorrupted: () => boolean;
  clearAll: () => boolean;
  checkHealth: () => LocalStorageHealthResult;
}

// Extend Window interface for localStorage utilities
declare global {
  interface Window {
    localStorageUtils: LocalStorageUtils;
  }
}

export interface CubeInfo {
  name: string;
  dimensionLevels: DimensionLevelInfo[] | [],
  description: string,
  dimensionCount: number,
  measureCount: number,
  measures: MeasureInfo[] | [],
  calculatedMembers: calculatedMember[] | []
}

export interface DimensionLevelInfo {
  name: string;
  length: number;
  levels: LevelInfo[] | [];
  allMember: string;
}

export interface DragConflict {
  message: string;
  targetArea: string;
}
export interface DimensionInfo {
  name: string;
  caption: string;
  type: string;
  cardinality: number;
  uniqueName: string;
}

export interface MeasureInfo {
  name: string;
  caption: string;
  uniqueName: string;
  groupName: string;
  dataType: string;
  precision: number;
  scale: number;
  units: string;
}

export interface ParsedDataResult {
  fields: XMLFieldInfo[] | [];
  data: ParsedRowData[] | [];
  dynamicColumns: DynamicColumn[] | [];
}

export interface CustomPivotTableProps {
  data: ParsedRowData[]; // Replace with actual type if known
  fields: XMLFieldInfo[];
  selectedRows: FieldInfo[];
  selectedColumns: FieldInfo[];
  selectedValues: FieldInfo[];
  dynamicColumns: DynamicColumn[];
  cubeInfo: CubeInfo;
  drillDownDetails?: Map<string, DrillDownHierarchy>;
  onDrillDownUpdate: (dimension: string, name: string, hierarchy: DrillDownHierarchyLevel[], type: string) => void;
  setLoadingRowDrillDown: (updater: (prev: Set<string>) => Set<string>) => void;
  loadingRowDrillDown: Set<string>;
  setLoadingColumnDrillDown: (updater: (prev: Set<string>) => Set<string>) => void;
  loadingColumnDrillDown: Set<string>;
  selectedFilters?: Array<{name: string, caption: string}>;
  filterValues?: Record<string, {values: Array<unknown>}>;
  onOpenFilter?: (field: FieldInfo) => void;
  onResetFilters?: () => void;
  onCellFormattingChange?: (formatting: any) => void; // Callback for when cell formatting changes
  // Summary options
  showSummary?: boolean; // Enable/disable summary display
  summaryMode?: 'compact' | 'full'; // Compact widget or full dashboard
  summaryConfig?: any; // SummaryConfig from pivotSummary types
}

export interface RowPath {
  field: string;
  level: string;
  value: string;
}

export interface DrillDownHierarchy {
  name: string;
  hierarchy: DrillDownHierarchyLevel[];
  type: string;
}

export interface DrillDownHierarchyLevel {
  level: number;
  mdxLevel?: number;
  members: string[];
}