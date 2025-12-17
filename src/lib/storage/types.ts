/**
 * KIMBALL Platform - Storage Abstraction Types
 *
 * Defines interfaces for storage providers (localStorage, ClickHouse, AWS)
 */

export interface Pipeline {
  id: string;
  name: string;
  description?: string;
  connection_config: Record<string, unknown>;
  selected_table: string;
  columns: Record<string, unknown>[];
  transformations: Record<string, unknown>[];
  erd_tables: Record<string, unknown>[];
  hierarchies: Record<string, unknown>[];
  deploy_config?: Record<string, unknown>;
  cube_xml?: string;
  created_at: string;
  modified_at: string;
}

export interface PipelineCreateInput {
  name: string;
  description?: string;
  connection_config: Record<string, unknown>;
  selected_table: string;
  columns: Record<string, unknown>[];
  transformations?: Record<string, unknown>[];
  erd_tables?: Record<string, unknown>[];
  hierarchies?: Record<string, unknown>[];
  deploy_config?: Record<string, unknown>;
  cube_xml?: string;
}

export interface PipelineUpdateInput {
  name?: string;
  description?: string;
  connection_config?: Record<string, unknown>;
  selected_table?: string;
  columns?: Record<string, unknown>[];
  transformations?: Record<string, unknown>[];
  erd_tables?: Record<string, unknown>[];
  hierarchies?: Record<string, unknown>[];
  deploy_config?: Record<string, unknown>;
  cube_xml?: string;
}

/**
 * Storage Provider Interface
 * All storage providers must implement this interface
 */
export interface IStorageProvider {
  /**
   * Get all pipelines
   */
  getAll(): Promise<Pipeline[]>;

  /**
   * Get pipeline by ID
   */
  getById(id: string): Promise<Pipeline | null>;

  /**
   * Create new pipeline
   */
  create(input: PipelineCreateInput): Promise<Pipeline>;

  /**
   * Update existing pipeline
   */
  update(id: string, input: PipelineUpdateInput): Promise<Pipeline | null>;

  /**
   * Delete pipeline
   */
  delete(id: string): Promise<boolean>;

  /**
   * Initialize storage (create tables, connect, etc.)
   */
  initialize(): Promise<void>;
}

/**
 * Storage provider types
 */
export type StorageProviderType = "localStorage" | "clickhouse" | "aws";
