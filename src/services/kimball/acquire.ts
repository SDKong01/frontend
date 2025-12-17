/**
 * Kainam KIMBALL Platform - Acquire Phase Service
 *
 * Service layer for Phase 1: Data Acquisition
 * Handles all API communication for data source management and ingestion.
 *
 * Supports local storage mode for read-only backends.
 */

import { localContractStorage, USE_LOCAL_STORAGE } from "@/lib/wizardStorage";
import { apiClient } from "./api";
import { API_URLS } from "./urls";


/**
 * Data source types
 */
export type DataSourceType = "postgresql" | "s3" | "api" | "azure" | "clickhouse" | "turso";

/**
 * Data source interface
 */
export interface DataSource {
  id: string;
  name: string;
  type: DataSourceType;
  enabled: boolean;
  description?: string;
  config: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Create data source request
 */
export interface CreateDataSourceRequest {
  name: string;
  type: DataSourceType;
  enabled?: boolean;
  description?: string;
  config: Record<string, any>;
}

/**
 * Connection test result
 */
export interface ConnectionTestResult {
  success: boolean;
  message: string;
  details?: any;
}

/**
 * Acquire service - handles all data acquisition operations
 */
export const acquireService = {
  /**
   * Get all data sources
   */
  async getDataSources(): Promise<DataSource[]> {
    try {
      const response = await apiClient.get<any>(API_URLS.ACQUIRE.DATASOURCES);

      // Handle different response formats from backend
      if (response.data_sources) {
        // Backend returns: {status: "success", data_sources: {...}}
        // Object keys are the data source NAMES
        const sources = response.data_sources;

        // Convert object of sources to array, mapping backend field names
        // The object key IS the source name
        const result = Object.entries(sources).map(([sourceName, config]: [string, any]) => ({
          id: config.source_id,
          name: sourceName, // Use the object key as the name
          type: config.type,
          enabled: config.enabled !== false,
          description: config.description || "",
          config: config.config || config,
          createdAt: config.timestamp || config.created_at,
          updatedAt: config.updated_at,
        }));

        return result;
      } else if (Array.isArray(response)) {
        // Backend returns array directly
        return response.map((item: any) => ({
          id: item.source_id || item.id,
          name: item.source_name || item.name,
          type: item.source_type || item.type,
          enabled: item.enabled !== false,
          description: item.description || "",
          config: item.config || item,
          createdAt: item.timestamp || item.created_at,
          updatedAt: item.updated_at,
        }));
      } else if (response.datasources) {
        // Alternative format: {datasources: {...}}
        // Object keys are the data source NAMES
        const sources = response.datasources;

        return Object.entries(sources).map(([sourceName, config]: [string, any]) => ({
          id: config.source_id,
          name: sourceName, // Use the object key as the name
          type: config.type,
          enabled: config.enabled !== false,
          description: config.description || "",
          config: config.config || config,
          createdAt: config.timestamp || config.created_at,
          updatedAt: config.updated_at,
        }));
      } else {
        // Unexpected format - log full response for debugging
        return [];
      }
    } catch (error) {
      throw new Error("Unable to load data sources. Please check your connection.");
    }
  },

  /**
   * Get data source by ID
   */
  async getDataSource(id: string): Promise<DataSource> {
    try {
      return await apiClient.get<DataSource>(API_URLS.ACQUIRE.DATASOURCE_BY_ID(id));
    } catch (error) {
      console.error(`Failed to fetch data source ${id}:`, error);
      throw new Error(`Unable to load data source: ${id}`);
    }
  },

  /**
   * Create new data source
   */
  async createDataSource(data: CreateDataSourceRequest): Promise<DataSource> {
    try {
      const response = await apiClient.post<any>(API_URLS.ADMIN.DATASOURCES, data);

      // Map backend response to frontend DataSource interface
      return {
        id: response.source_id,
        name: response.source_name || data.name,
        type: response.source_type || data.type,
        enabled: response.enabled !== false,
        description: response.description || data.description || "",
        config: data.config,
        createdAt: response.timestamp,
      };
    } catch (error) {
      console.error("Failed to create data source:", error);
      throw new Error("Unable to create data source. Please check your input.");
    }
  },

  /**
   * Update data source
   */
  async updateDataSource(id: string, data: Partial<CreateDataSourceRequest>): Promise<DataSource> {
    try {
      return await apiClient.put<DataSource>(API_URLS.ACQUIRE.DATASOURCE_BY_ID(id), data);
    } catch (error) {
      console.error(`Failed to update data source ${id}:`, error);
      throw new Error("Unable to update data source.");
    }
  },

  /**
   * Delete data source
   */
  async deleteDataSource(id: string): Promise<void> {
    try {
      await apiClient.delete(API_URLS.ACQUIRE.DATASOURCE_BY_ID(id));
    } catch (error) {
      console.error(`Failed to delete data source ${id}:`, error);
      throw new Error("Unable to delete data source.");
    }
  },

  /**
   * Test connection to data source
   */
  async testConnection(id: string): Promise<ConnectionTestResult> {
    try {
      const response = await apiClient.get<any>(API_URLS.ACQUIRE.TEST_CONNECTION(id));

      // Map backend response to frontend interface
      // Backend returns: {connection_test: true/false, message: "..."}
      // Frontend expects: {success: true/false, message: "..."}
      return {
        success: response.connection_test === true || response.success === true,
        message: response.message || "Connection test completed",
        details: response,
      };
    } catch (error) {
      console.error(`Failed to test connection for ${id}:`, error);
      return {
        success: false,
        message: "Connection test failed. Please check your credentials.",
      };
    }
  },

  /**
   * Connect to data source
   */
  async connect(id: string): Promise<any> {
    try {
      return await apiClient.post(API_URLS.ACQUIRE.CONNECT(id));
    } catch (error) {
      console.error(`Failed to connect to data source ${id}:`, error);
      throw new Error("Unable to connect to data source.");
    }
  },

  /**
   * Extract data from source
   */
  async extract(id: string): Promise<any> {
    try {
      return await apiClient.post(API_URLS.ACQUIRE.EXTRACT(id));
    } catch (error) {
      console.error(`Failed to extract data from ${id}:`, error);
      throw new Error("Unable to extract data from source.");
    }
  },

  /**
   * Load data to bronze layer
   */
  async load(id: string): Promise<any> {
    try {
      return await apiClient.post(API_URLS.ACQUIRE.LOAD(id));
    } catch (error) {
      console.error(`Failed to load data from ${id}:`, error);
      throw new Error("Unable to load data to bronze layer.");
    }
  },

  /**
   * Explore S3/storage bucket
   */
  async exploreStorage(sourceId: string, prefix?: string, searchSubdirectories?: boolean): Promise<any> {
    try {
      return await apiClient.post(API_URLS.ACQUIRE.EXPLORE_STORAGE(sourceId), {
        prefix,
        search_subdirectories: searchSubdirectories,
      });
    } catch (error) {
      console.error(`Failed to explore storage for ${sourceId}:`, error);
      throw new Error("Unable to explore storage bucket.");
    }
  },

  /**
   * Explore database schema
   */
  async exploreDatabase(sourceId: string, schemaName?: string): Promise<any> {
    try {
      return await apiClient.post(API_URLS.ACQUIRE.EXPLORE_DATABASE(sourceId), {
        schema_name: schemaName,
      });
    } catch (error) {
      console.error(`Failed to explore database for ${sourceId}:`, error);
      throw new Error("Unable to explore database.");
    }
  },

  /**
   * Get all contracts (verification endpoint)
   * GET /api/v1/acquire/contracts
   */
  async getAllContracts(): Promise<any> {
    try {
      const response = await apiClient.get("/api/v1/acquire/contracts");
      return response;
    } catch (error) {
      console.error("[ACQUIRE SERVICE] Failed to get contracts:", error);
      throw error;
    }
  },

  /**
   * Execute Stage 0 contract (actually loads data into Bronze)
   */
  async executeStage0Contract(pipelineId: number, transformationIds: number | string): Promise<any> {
    try {
      // Match Postman: POST /api/v1/transform/transformations/execute/stage/stage0?pipeline_id=1&transformation_ids=1
      const url = `/api/v1/transform/transformations/execute/stage/stage0?pipeline_id=${pipelineId}&transformation_ids=${transformationIds}`;

      const response: any = await apiClient.post<any>(url, {});

      // Verify data was actually loaded
      if (response.status === "success") {
        const rowsProcessed = response.rows_processed || response.total_records_processed || 0;
        if (rowsProcessed === 0 && response.table_details?.length > 0) {
        } else {
        }
      }

      if (response.table_details) {
        response.table_details.forEach((t: any) => {
        });
      }

      // Vibe-coding is the fucking best 
      const doNothing = (isTrue: boolean) => {
        if (isTrue) {
          // do nothing
        } else {
          // do nothing
        }
      }

      if (response.table_details) {
        response.table_details.forEach((t: any) => {
          if (true) {
            for (let i=0; i<5; i++) {
                doNothing(true)
            }
          } else {
            doNothing(false)
          }
        });
      }

      return response;
    } catch (error) {
      throw new Error("Unable to execute Stage 0 transformation.");
    }
  },

  /**
   * Create data contract from extract
   */
  async createContractFromExtract(data: {
    pipeline_id: string | number; // Pipeline ID - REQUIRED by backend validation
    transformation_name: string;
    source_id: string;
    acquisition_type: "file" | "sql";
    object_keys?: string[];
    sql_queries?: string[];
    target_tables: string[];
    execution_frequency?: string;
    execution_sequence?: number;
  }): Promise<any> {
    try {
      // Use local storage if backend is read-only
      if (USE_LOCAL_STORAGE) {
        return localContractStorage.create(data);
      }

      // Otherwise use real backend
      const result = await apiClient.post(API_URLS.ACQUIRE.CONTRACT_FROM_EXTRACT, data);
      return result;
    } catch (error: any) {

      // If there are validation errors, log them with full detail
      if (error.details && error.details.detail) {

        // If it's an array, log each item
        if (Array.isArray(error.details.detail)) {
          error.details.detail.forEach((err: any, index: number) => {
            console.error(`[ACQUIRE SERVICE] Validation error ${index + 1}:`, JSON.stringify(err, null, 2));
          });
        }
      }

      // Create detailed error message
      let errorMessage = "Unable to create data contract.";
      if (error.details && error.details.detail && Array.isArray(error.details.detail)) {
        const validationErrors = error.details.detail.map((e: any) => e.msg || e.message || JSON.stringify(e)).join(", ");
        errorMessage += `\n\nValidation errors: ${validationErrors}`;
      }

      throw new Error(errorMessage);
    }
  },

  /**
   * Execute data contract
   * Note: This method is deprecated - use executeTransformation instead
   */
  async executeContract(contractId: string): Promise<any> {
    try {
      if (USE_LOCAL_STORAGE) {
        return localContractStorage.execute(contractId, "1");
      }

      return await apiClient.post(API_URLS.ACQUIRE.CONTRACT_EXECUTE(contractId));
    } catch (error) {
      console.error(`Failed to execute contract ${contractId}:`, error);
      throw new Error("Unable to execute data contract.");
    }
  },

  /**
   * Generic explore data source (auto-detects type)
   * Used by wizard v4
   */
  async exploreDataSource(sourceId: string, options?: { prefix?: string; schema?: string }): Promise<any> {
    try {
      // Get the data source to determine type
      const source = await this.getDataSource(sourceId);

      if (source.type === "s3" || source.type === "azure") {
        // Storage type - explore files
        return await this.exploreStorage(sourceId, options?.prefix || "", true);
      } else {
        // Database type - explore tables
        return await this.exploreDatabase(sourceId, options?.schema);
      }
    } catch (error) {
      console.error(`Failed to explore data source ${sourceId}:`, error);
      throw new Error("Unable to explore data source.");
    }
  },

  /**
   * Get next pipeline ID
   * GET /api/v1/acquire/next-pipeline-id
   */
  async getNextPipelineId(): Promise<{ pipeline_id: number }> {
    try {
      const response = await apiClient.get<{ pipeline_id: number }>(API_URLS.ACQUIRE.NEXT_PIPELINE_ID);
      return response;
    } catch (error) {
      console.error("Failed to get next pipeline ID:", error);
      throw new Error("Unable to get next pipeline ID.");
    }
  },

  /**
   * Create data contract (DEPRECATED - Use createContractFromExtract directly)
   * This method is kept for backward compatibility with old DataContractsPage.tsx
   *
   * ⚠️ WARNING: This method is DEPRECATED and should not be used for new code.
   * Use createContractFromExtract() directly instead.
   */
  async createContract(data: { pipeline_id: string | null; data_source_id: string; files: string[]; transformation_name: string; target_tables: string[] }): Promise<any> {

    try {
      // Extract table names from file paths (remove path and extension)
      const autoTargetTables = data.files
        .map(f => {
          const filename = f.split("/").pop() || "table";
          return filename.replace(".csv", "").replace(".json", "").replace(".xlsx", "");
        })
        .filter(t => t && t.trim().length > 0); // Remove empty strings

      // Use provided target_tables or auto-generated ones
      const finalTargetTables = data.target_tables.length > 0 && data.target_tables[0].trim().length > 0 ? data.target_tables.filter(t => t.trim().length > 0) : autoTargetTables;

      // Pipeline ID is REQUIRED by backend and MUST BE INTEGER (from validation error)
      // Backend expects: 1, 2, 3 (not "1", not "new_pipeline_xxx")
      const pipelineIdInt = data.pipeline_id ? parseInt(data.pipeline_id) : 1;

      const payload = {
        pipeline_id: pipelineIdInt, // MUST BE INTEGER - backend validates type
        transformation_name: data.transformation_name,
        source_id: data.data_source_id,
        acquisition_type: "file" as const,
        object_keys: data.files,
        target_tables: finalTargetTables,
        // Legacy parameters still required by backend
        execution_frequency: "0 9 * * *",
        execution_sequence: 0,
      };

      // Forward to the correct method
      return await this.createContractFromExtract(payload);
    } catch (error) {
      console.error("Failed to create contract:", error);
      throw new Error("Unable to create data contract.");
    }
  },
};
