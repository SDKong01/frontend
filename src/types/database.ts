export interface DatabaseColumn {
  name: string;
  type: string;
  isNullable: boolean;
  recordCount?: number;
  uniqueValues?: number;
  nullCount?: number;
  nullPercentage?: number;
  cardinality?: "low" | "medium" | "high";
  isAnalyzing?: boolean;
  analysisError?: string;
  valueDistribution?: ValueDistribution[];
}

export interface ValueDistribution {
  value: string;
  count: number;
  percentage: number;
}

export interface DatabaseConnection {
  // Connection type
  connectionType: "clickhouse" | "essbase";

  // Common fields
  username: string;
  password: string;

  // ClickHouse-specific fields
  hostname?: string;
  port?: string;
  catalog?: string;
  schema?: string;
  authMethod?: "native" | "kerberos" | "token";
  accessToken?: string;
  useSSL?: boolean;
  useProxy?: boolean;
  proxyHost?: string;
  proxyPort?: string;
  useSSH?: boolean;
  sshHost?: string;
  sshPort?: string;
  sshUser?: string;

  // Essbase-specific fields
  japiProvider?: string;
  olapServer?: string;
  application?: string;
  cube?: string;
}

export interface QueryResult {
  success: boolean;
  data?: any[];
  error?: string;
  executionTime?: number;
}
