// Monza Cube Types and Interfaces

export interface MonzaCubeLevel {
  name: string;
  column: string;
  uniqueMembers: boolean;
  ordinalColumn?: string;
}

export interface CubeStructure {
  id?: string;
  name: string;
  tableName: string;
  schemaName: string;
  dimensions: string[];
  measures: string[];
  xmlContent: string;
}

export interface CubeDefinitionAPI {
  id?: string;
  name: string;
  xml: string;
  datasourceId: string;
  active: boolean;
  description?: string;
}

export interface MonzaCubeHierarchy {
  name: string;
  hasAll: boolean;
  allMemberName: string;
  levels: MonzaCubeLevel[];
}

export interface MonzaCubeDimension {
  name: string;
  hierarchy: MonzaCubeHierarchy;
}

export interface MonzaCubeMeasure {
  name: string;
  column: string;
  aggregator: "sum" | "avg" | "count" | "min" | "max" | "distinct-count";
  formatString: string;
}

export interface CubeConnection {
  id: string;
  type: "clickhouse" | "demo";
  hostname?: string;
  port?: number | string; // Allow both number and string like DatabaseConnection
  username?: string;
  password?: string;
  catalog?: string;
  schema?: string;
  ssl?: boolean;
  isDemo?: boolean;
  testResult?: {
    success: boolean;
    message: string;
    timestamp: string;
  };
}

export interface MonzaCubeDefinition {
  name: string;
  description?: string;
  tableName: string;
  schemaName?: string;
  dimensions: MonzaCubeDimension[];
  measures: MonzaCubeMeasure[];
  connection?: CubeConnection;
  isDemo?: boolean;
  xmlContent?: string;
  source?: "created" | "imported" | "demo";
  // Multi-cube XML support
  isMultiCube?: boolean;
  multiCubeXML?: string;
}

export interface MonzaCatalogRequest {
  name: string;
  xml: string;
  urlToXml: string;
  active: boolean;
  datasourceId: string;
}

export interface MonzaCatalogResponse {
  id: string;
  name: string;
  active: boolean;
  datasourceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface MonzaApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface CubeDeploymentOptions {
  validateXml?: boolean;
  refreshServer?: boolean;
  overwriteExisting?: boolean;
  timeout?: number;
}

export interface CubeValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Local cube storage interfaces
export interface SavedCubeDefinition {
  id: string;
  name: string;
  description?: string;
  cubeDefinition: MonzaCubeDefinition;
  createdAt: string;
  updatedAt: string;
  tags?: string[];
  connection?: CubeConnection;
  isDemo?: boolean;
  source?: "created" | "imported" | "demo";
  // For imported cubes - simplified structure from XML parsing
  dimensions?: string[];
  measures?: string[];
  xmlContent?: string;
}

// Server configuration interface
export interface MonzaServerConfig {
  name: string;
  apiBaseUrl: string;
  xmlServiceUrl: string;
  defaultDatasourceId: string;
  apiKey?: string;
  apiToken?: string;
  active: boolean;
}

// Environment configuration interface
export interface MonzaConfig {
  servers: MonzaServerConfig[];
  defaultServer: string;
  enableValidation: boolean;
  enableLogging: boolean;
  deploymentTimeout: number;
  restartTomcatUrl?: string;
}

// Server connection test result
export interface ServerConnectionTest {
  serverName: string;
  serverUrl: string;
  connected: boolean;
  responseTime?: number;
  error?: string;
  lastTested: string;
}

// Multi-server API response
export interface MultiServerResponse<T = any> {
  success: boolean;
  results: {
    [serverName: string]: MonzaApiResponse<T>;
  };
  message?: string;
}

export interface ApplicationResponse {
    success: boolean;
    data: any[];
    source: string;
    timestamp: string;
    count: number;
}

export interface ApplicationStatusResponse {
  success: boolean
  message: string;
  status: "success" | "stopped" | "error" | "unknown";
  stdout: string;
  timestamp: string;
}

export interface RestartApplicationResponse {
  success: boolean;
  message: string;
  timestamp: string;
}

export interface DatabaseTablesResponse {
  status: string;
  schema: string;
  tables_found: number;
  tables: string[];
  query: string;
}

export interface DatabaseColumnsResponse {
  status: string;
  schema: string;
  table: string;
  columns_found: number;
  columns: {
    column_name: string;
    data_type: string;
  }[];
}

// Represents a single cube item in the response
export interface Cube {
  id: string;
  name: string;
  xml: string;
  active: boolean;
}

export interface ParsedCube {
  id: string;
  name: string;
  active: boolean;
  parsedData: any[];
}

// Define the processed (parsed) cube data
export interface ParsedCubeData {
  cubes: never[];
  success: boolean;
  data: ParsedCube[];
  source: string;
  timestamp: string;
  count: number;
}

export interface CreateCubeDefinition {
  id?: string;
  name: string;
  xml: string;
  active?: boolean;
}

export interface SaveCubeResponse {
  success: boolean;
  id: string;
  name: string;
  xml: string;
  active: boolean;
}

export interface CubeByNameResponse {
  success: boolean;
  message: string;
  cube_name?: string;
  xml?: string;
  file_path?: string;
}

export interface Level {
  id: string;
  name: string;
  column: string;
  uniqueMembers: boolean;
  ordinalColumn?: string;
}

export interface Dimension {
  id: string;
  name: string;
  allMemberName: string;
  type: "Numeric" | "String";
  levels: Level[];
}

export interface Measure {
  id: string;
  name: string;
  column: string;
  aggregator: string;
  formatString: string;
  visible?: boolean;
}
export interface calculatedMember {
  id: string;
  name: string;
  formula: string;
  formatString: string;
  solveOrder: string;
  visible?: boolean;
  selectedMeasure?: string;
}

export interface CubeDefinition {
  id ?: string;
  schemaName?: string;
  cubeName: string;
  tableName: string;
  dimensions: Dimension[];
  measures: Measure[];
  calculatedMember: calculatedMember[]
}


export interface CubeResponse {
  success: boolean;
  message: string;
  cube_name?: string;
  schema_name?: string;
  file_path?: string;
}

export interface DeleteCubeResponse {
  success: boolean;
  message: string;
}

