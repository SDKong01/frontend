// Connection and Session Types
export interface Connection {
    id: string;
    name: string;
    url: string;
    username: string;
    password: string;
    catalog: string;
    baseUrl?: string;
}

export interface StoredConnection extends Connection {
    baseUrl: string;
}

export interface SessionInfo {
    sessionId: string;
    connectionId: string;
    createdAt: Date;
}

// XMLA Request/Response Types
export interface XMLARequest {
    xmlBody: string;
    timeout?: number;
    headers?: Record<string, string>;
}

export interface XMLAResponse {
    success: boolean;
    data?: string;
    error?: string;
    status?: number;
    statusText?: string;
}

// Query Types
export interface QueryAnalysis {
    complexity: 'low' | 'medium' | 'high';
    suggestions: string[];
    estimatedTime?: number;
}

export interface QueryOptions {
    catalog?: string | null;
    format?: 'Tabular' | 'Multidimensional' | 'Raw';
    maxRetries?: number;
    timeout?: number;
}

export interface MDXQueryOptions extends QueryOptions {
    includeCalculatedMembers?: boolean;
    includeParentInfo?: boolean;
    cellProperties?: string[];
}

// Cube Metadata Types
export interface CubeLevel {
    name: string;
    caption?: string;
    number?: number;
    level?: string;
    type?: 'REGULAR' | 'ALL' | 'CALCULATED' | 'MEASURE';
    cardinality?: number;
    column: string;
    uniqueMembers?: boolean;
}

export interface CubeHierarchy {
    name: string;
    caption?: string;
    uniqueName?: string;
    displayFolder?: string | null;
    origin?: 'USER_DEFINED' | 'SYSTEM_GENERATED' | 'SCHEMA_GENERATED';
    cardinality?: number;
    defaultMember?: string | null;
    allMember?: string;
    allMemberName?: string;
    hasAll?: boolean;
    levels: CubeLevel[];
}

export interface CubeDimension {
    name: string;
    caption?: string;
    type?: 'UNKNOWN' | 'TIME' | 'MEASURE' | 'QUANTITATIVE' | 'ACCOUNTS' | 'CUSTOMERS' | 'PRODUCTS' | 'SCENARIO' | 'UTILITY' | 'CURRENCY' | 'RATES' | 'CHANNEL' | 'PROMOTION';
    cardinality?: number;
    uniqueName?: string;
    hierarchies: CubeHierarchy[];
}

export enum Aggregator {
    SUM = 'SUM',
    COUNT = 'COUNT',
    MIN = 'MIN',
    MAX = 'MAX',
    AVG = 'AVG',
    DISTINCT_COUNT = 'DISTINCT_COUNT'
}
export interface CubeMeasure {
    name: string;
    caption?: string;
    uniqueName?: string;
    groupName?: string;
    dataType?: 'NUMERIC' | 'STRING' | 'BOOLEAN' | 'DATE' | 'CURRENCY';
    precision?: number;
    scale?: number;
    units?: string | null;
    column: string;
    aggregator: Aggregator;
    formatString: string;
}

export interface calculatedMember {
  id: string;
  name: string;
  formula: string;
  formatString: string;
  solveOrder: string;
  visible?: boolean;
  selectedMeasure?: string;
  dimension?: string;
}
export interface CubeMetadata {
    name: string;
    caption?: string;
    type?: 'CUBE' | 'VIRTUAL_CUBE' | 'LINKED_CUBE' | 'MEASURE_GROUP';
    lastSchemaUpdate?: Date | null;
    lastDataUpdate?: Date | null;
    tableName: string;
    dimensions?: CubeDimension[];
    measures?: CubeMeasure[];
    calculatedMembers?: calculatedMember[];
}

// Field Types for UI
export interface FieldInfo {
    name: string;
    caption: string;
    type: string;
    hasIssue: boolean;
    uniqueName: string;
    cardinality?: number;
    groupName?: string;
    dataType?: string;
    dimension: string;
    mdxPath?: string[];
    originalLevel?: number;
    sqlField: string;
}

export interface XMLFieldInfo {
    name: string;
    originalName: string;
    type: string;
    sqlField: string;
    originalSqlField: string;
    parent: string;
    grandParent: string | null;
    dimension: string;
    level?: number;
    originalLevel?: number;
    mdxPath?: string[];
    levelName?: string;
    parentLevelName?: string;
}

export interface ExpandedFieldInfo extends FieldInfo {
    displayName: string;
    parentDimension?: string;
    parent: string;
}

// Column field interface for UI components
export interface ColumnField {
    value?: string;
    caption?: string;
    name?: string;
    displayName?: string;
    parentDimension?: string;
    field?: string;
}

export interface DiscoveredFields {
    fields: FieldInfo[];
    dimensions: CubeDimension[];
    measures: CubeMeasure[];
    dimensionLevels: Array<{
        name: string;
        length: number;
        levels: CubeLevel[];
    }>;
    dimensionCount: number;
    measureCount: number;
    totalCount: number;
    calculatedMembers?: calculatedMember[];
}

// Drill-down Types
export interface DrillDownItem {
    dimension: string;
    axis: 'rows' | 'columns';
    currentLevel: string;
    nextLevel?: string;
    isLeaf: boolean;
    value?: string;
    path?: string[];
}

// MDX Query Generation Types
export interface MDXQueryParams {
    cubeName: string;
    values: string[];
    rows: string[];
    columns: string[];
    clickedItem?: DrillDownItem | null;
    selectedColumns?: string[] | null;
    columnSet?: string | null;
    rowSet?: string | null;
}

// Connection Test Types
export interface ConnectionTestResult {
    success: boolean;
    message: string;
    sessionId?: string;
    connectionName?: string;
    error?: Error;
}

// API Response Types
export interface CubeMetadataAPIResponse {
    Schema: {
        Cube: Array<{
            name: string;
            Table: {
                name: string;
            };
            Dimension: Array<{
                name: string;
                Hierarchy: Array<{
                    allMemberName: string;
                    hasAll: string;
                    Level: Array<{
                        name: string;
                        column: string;
                        uniqueMembers?: string;
                    }>;
                }>;
            }>;
            Measure: Array<{
                name: string;
                column: string;
                aggregator?: string;
                formatString?: string;
            }>;
        }>;
    };
}

// Service State Types
export interface ServiceState {
    connections: Map<string, StoredConnection>;
    activeConnectionId: string | null;
    sessionIds: Map<string, string>;
    cubeMetadata?: CubeMetadata[];
}

// Configuration Types
export interface ServiceConfig {
    defaultTimeout: number;
    maxRetries: number;
    retryDelay: number;
    enableLogging: boolean;
    enableMetrics: boolean;
}

// Performance Types
export interface QueryMetrics {
    startTime: Date;
    endTime: Date;
    duration: number;
    complexity: 'low' | 'medium' | 'high';
    retryCount: number;
    success: boolean;
}

export interface QueryOptimizerAnalysis {
    complexity: 'low' | 'medium' | 'high';
    suggestions: string[];
    estimatedTime: string;
    warnings: string[];
}

export interface DimensionMap {
    [key: string]: string[];
}