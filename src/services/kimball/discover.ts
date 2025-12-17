/**
 * Kainam KIMBALL Platform - Discover Phase Service
 *
 * Service layer for Phase 2: Metadata Discovery
 * Handles intelligent type inference, metadata analysis, and quality assessment.
 *
 * Supports client-side storage for read-only backends.
 */

import { apiClient } from "./api";
import { API_URLS } from "./urls";
import { localDiscoveryStorage } from "@/lib/wizardStorage";

/**
 * Metadata record interface
 */
export interface MetadataRecord {
  original_table_name: string;
  original_column_name: string;
  new_table_name: string;
  new_column_name: string;
  inferred_type: string;
  classification: string;
  confidence: number;
  pattern_matched?: string;
  sample_values?: string[];
}

/**
 * Analyze request
 */
export interface AnalyzeRequest {
  schema_name: string;
  include_quality?: boolean;
  include_relationships?: boolean;
}

/**
 * Metadata edit request
 */
export interface MetadataEditRequest {
  schema_name: string;
  original_table_name: string;
  original_column_name: string;
  new_table_name?: string;
  new_column_name?: string;
  classification?: string;
}

/**
 * Discover service - handles all metadata discovery operations
 */
export const discoverService = {
  /**
   * Analyze schema and infer types (alias for analyzeSchema)
   */
  async analyze(request: { schema_name: string; include_sample_data?: boolean; sample_size?: number }): Promise<any> {
    try {
      return await apiClient.post(API_URLS.DISCOVER.ANALYZE, request);
    } catch (error) {
      console.error("Failed to analyze:", error);
      throw new Error("Unable to analyze schema. Please check the schema name.");
    }
  },

  /**
   * Analyze schema and infer types
   */
  async analyzeSchema(request: AnalyzeRequest): Promise<any> {
    try {
      return await apiClient.post(API_URLS.DISCOVER.ANALYZE, request);
    } catch (error) {
      console.error("Failed to analyze schema:", error);
      throw new Error("Unable to analyze schema. Please check the schema name.");
    }
  },

  /**
   * Get metadata for tables
   */
  async getMetadata(tableName?: string): Promise<MetadataRecord[]> {
    try {
      const url = tableName ? `${API_URLS.DISCOVER.METADATA}?table_name=${tableName}` : API_URLS.DISCOVER.METADATA;

      const response = await apiClient.get<any>(url);

      // Handle different response formats from backend
      if (response.metadata) {
        // Backend returns: {status: "success", metadata: [...]}
        return response.metadata;
      } else if (Array.isArray(response)) {
        // Backend returns array directly
        return response;
      } else {
        // Unexpected format
        return [];
      }
    } catch (error) {
      console.error("Failed to fetch metadata:", error);
      throw new Error("Unable to load metadata.");
    }
  },

  /**
   * Edit metadata
   */
  async editMetadata(data: MetadataEditRequest): Promise<any> {
    try {
      return await apiClient.put(API_URLS.DISCOVER.METADATA_EDIT, data);
    } catch (error) {
      console.error("Failed to edit metadata:", error);
      throw new Error("Unable to update metadata.");
    }
  },

  /**
   * Store discovery metadata
   */
  async storeMetadata(metadata: MetadataRecord[]): Promise<any> {
    try {
      return await apiClient.post(API_URLS.DISCOVER.STORE_METADATA, { metadata });
    } catch (error) {
      console.error("Failed to store metadata:", error);
      throw new Error("Unable to store metadata.");
    }
  },

  /**
   * Test intelligent type inference
   */
  async testInference(values: string[], columnName: string): Promise<any> {
    try {
      // Backend expects: column_name and sample_values (not values)
      return await apiClient.post(API_URLS.DISCOVER.INTELLIGENT_INFERENCE, {
        column_name: columnName,
        sample_values: values, // Fixed: was 'values'
      });
    } catch (error) {
      console.error("Failed to test inference:", error);
      throw new Error("Type inference test failed.");
    }
  },

  /**
   * Submit learning correction
   */
  async submitCorrection(correction: any): Promise<any> {
    try {
      return await apiClient.post(API_URLS.DISCOVER.LEARN_CORRECTION, correction);
    } catch (error) {
      console.error("Failed to submit correction:", error);
      throw new Error("Unable to submit learning correction.");
    }
  },

  /**
   * Query discover metadata (verification endpoint)
   * GET /api/v1/discover/query/discover-metadata
   */
  async queryDiscoverMetadata(): Promise<any> {
    try {
      const response = await apiClient.get("/api/v1/discover/query/discover-metadata");
      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Run discovery for a pipeline
   * Calls backend to analyze ACTUAL Bronze tables (gets real columns!)
   * Falls back to client-side hardcoded patterns if backend unavailable
   */
  async runDiscovery(pipelineId: string): Promise<any> {

    // Check if Stage 0 was executed
    const stage0Key = `kimball_wizard_v4_execution_stage0_${pipelineId}`;
    const stage0Data = localStorage.getItem(stage0Key);

    if (!stage0Data) {
      throw new Error("No Stage 0 execution data found. Execute Data Contracts first!");
    }

    // const stage0 = JSON.parse(stage0Data);

    try {
      const response: any = await apiClient.post(API_URLS.DISCOVER.ANALYZE, {
        schema_name: "bronze",
        include_sample_data: true,
        sample_size: 100,
      });


      // Backend returns: { status, analysis_results: [...] }
      const rawResults = response.analysis_results || response.metadata || response.results || [];

      if (rawResults.length === 0) {
        throw new Error("Backend returned empty results");
      }

      // MAP backend field names to frontend field names
      const results = rawResults.map((item: any) => ({
        // Backend uses: table_name, column_name
        // Frontend needs: original_table, new_table, original_column, new_column
        original_table: item.table_name || item.original_table || "",
        new_table: item.new_table_name || item.new_table || item.table_name || "",
        original_column: item.column_name || item.original_column || "",
        new_column: item.new_column_name || item.new_column || item.column_name || "",
        inferred_type: item.inferred_type || item.data_type || "string",
        classification: item.classification || "dimension",
        confidence: item.confidence || 0.9,
        cardinality: item.cardinality,
        null_count: item.null_count,
        sample_values: item.sample_values,
      }));

      // Save to localStorage for later retrieval
      localStorage.setItem(`kimball_wizard_v4_discovery_${pipelineId}`, JSON.stringify(results));

      return {
        status: "success",
        results,
        analysis_results: results,
        tables_analyzed: new Set(results.map((r: any) => r.original_table)).size,
        columns_discovered: results.length,
        source: "backend_bronze_analysis",
      };
    } catch (error) {
      // NO FALLBACK - Backend must work!
      throw error;
    }
  },

  /**
   * Get discovery results
   * Retrieves from localStorage (previously stored during runDiscovery)
   */
  async getDiscoveryResults(pipelineId: string): Promise<any> {
    try {
      // Try localStorage first (from previous discovery run)
      const key = `kimball_wizard_v4_discovery_${pipelineId}`;
      const stored = localStorage.getItem(key);

      if (stored) {
        return { metadata: JSON.parse(stored), results: JSON.parse(stored) };
      }

      // Fall back to backend if available
      return await apiClient.get(`/discover/results/${pipelineId}`);
    } catch (error) {
      console.error("Failed to get discovery results:", error);
      return { metadata: [], results: [] };
    }
  },

  /**
   * Save discovery changes
   * In REAL backend: Discovery is ALREADY saved by /discover/analyze
   * This just persists to localStorage for client-side tracking
   */
  async saveDiscoveryChanges(pipelineId: string, data: any): Promise<any> {

    // Always save to localStorage for client-side state
    const result = localDiscoveryStorage.save(pipelineId, data);

    // In real backend mode, data is ALREADY in metadata.discovery from analyze endpoint
    // No additional save needed - just return success

    return result;
  },

  /**
   * Generate time dimension (Calendar table)
   * Calls backend: POST /api/v1/model/calendar/generate
   */
  async generateTimeDimension(data: any): Promise<any> {

    try {
      // Call REAL backend endpoint (matches Postman Step 2: Generate Calendar Dimension)
      const response = await apiClient.post("/api/v1/model/calendar/generate", {
        start_date: data.start_date,
        end_date: data.end_date,
      });

      return response;
    } catch (error) {
      // NO FALLBACK - Backend must work!
      throw error;
    }
  },

  /**
   * Generate Stage1 transformations
   * Calls backend: POST /api/v1/transform/generate-stage1-from-discovery?pipeline_id=1
   */
  async generateStage1(pipelineId: string): Promise<any> {

    try {
    // Call REAL backend endpoint (matches Postman Step 3)
    const response: any = await apiClient.post(`/api/v1/transform/generate-stage1-from-discovery?pipeline_id=${pipelineId}`);

    // Check if transformations have sequences
    if (response.transformations && response.transformations.length > 0) {
      const firstTransform = response.transformations[0];
      if (firstTransform.sequences && firstTransform.sequences.length > 0) {
      } else {
      }
    }

      // If backend doesn't return sequences in generate response, fetch them separately
      let transformations = response.transformations || [];

          if (transformations.length > 0 && (!transformations[0].sequences || transformations[0].sequences.length === 0)) {
        try {
          // Fetch transformations WITH sequences from database
          const fetchResponse: any = await apiClient.get(`/api/v1/transform/transformations?stage=stage1&pipeline_id=${pipelineId}`);
          // Handle different response formats (guarding for unknown shape)
          if (Array.isArray(fetchResponse)) {
            transformations = fetchResponse;
          } else if (fetchResponse && fetchResponse.transformations) {
            transformations = fetchResponse.transformations;
          } else if (fetchResponse && fetchResponse.data) {
            transformations = fetchResponse.data;
          } else {
            transformations = [fetchResponse];
          }

          if (transformations.length > 0) {
            // MAP backend field names: "statements" → "sequences"
            transformations = transformations.map((t: any) => ({
              ...t,
              sequences: (t.sequences || t.statements || []).map((stmt: any) => ({
                sequence_number: stmt.sequence_number || stmt.execution_sequence,
                sql: stmt.sql || stmt.sql_statement || stmt.transformation_sql,
                description: stmt.description || stmt.statement_type,
                statement_type: stmt.statement_type,
              })),
            }));

            if (transformations[0].sequences && transformations[0].sequences.length > 0) {
            }
          }
        } catch (fetchError) {
          console.error("[DISCOVER SERVICE] Failed to fetch transformations:", fetchError);
        }
      }

      // Save to localStorage for UI state only
      if (transformations.length > 0) {
        const key = `kimball_wizard_v4_transformations_stage1_${pipelineId}`;
        localStorage.setItem(key, JSON.stringify({ transformations }));
      }

      return { ...response, transformations };
    } catch (error) {

      // NO FALLBACK - Backend must work!
      throw error;
    }
  },

  /**
   * Get Stage1 transformations (ALWAYS from localStorage)
   * Transformations are generated client-side and stored locally
   */
  async getStage1Transformations(pipelineId: string): Promise<any> {
    // Always use localStorage - transformations are client-side generated
    const key = `kimball_wizard_v4_transformations_stage1_${pipelineId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : { transformations: [] };
  },

  /**
   * Save Stage1 transformations
   * Backend stores in metadata.transformation1 table automatically during generation
   * This just saves to localStorage for UI state
   */
  async saveStage1Transformations(pipelineId: string, data: any): Promise<any> {

    // Always save to localStorage for UI state
    const key = `kimball_wizard_v4_transformations_stage1_${pipelineId}`;
    localStorage.setItem(key, JSON.stringify(data));

    // In real backend mode, transformations are saved by generate endpoint
    return { status: "success", message: "Transformations saved" };
  },

  /**
   * Execute Stage1 transformations
   * Calls backend: POST /api/v1/transform/transformations/execute/stage/stage1?pipeline_id=1&parallel=true
   */
  async executeStage1(pipelineId: string, parallel: boolean = true): Promise<any> {

    try {
      // Call REAL backend endpoint (matches Postman Step 4)
      const response: any = await apiClient.post(`/api/v1/transform/transformations/execute/stage/stage1?pipeline_id=${pipelineId}&parallel=${parallel}`);

      // Parse nested results structure if exists
      if (response.results) {

        // Extract table_details from results
        const tableDetailsFromResults = [];
        for (const [key, value] of Object.entries(response.results)) {
          if (typeof value === "object" && value !== null) {
            const result = value as any;

            // Try to find target_table from validation_details (in execution_results array)
            let targetTable = result.target_table;
            let rowCount = result.total_records_processed || 0;

            if (!targetTable && result.execution_results) {
              const validationResult = result.execution_results.find((r: any) => r.validation_details);

              if (validationResult) {
                if (validationResult.validation_details?.target_table) {
                  const fullTableName = validationResult.validation_details.target_table;
                  targetTable = fullTableName.includes(".") ? fullTableName.split(".").pop() : fullTableName;
                  rowCount = validationResult.validation_details.target_count || rowCount;
                }
              } else {
              }
            }

            if (targetTable) {
              // Get column count from discovery metadata
              const discoveryKey = `kimball_wizard_v4_discovery_${pipelineId}`;
              const discoveryData = localStorage.getItem(discoveryKey);
              let columnCount = 0;

              if (discoveryData) {
                const discovery = JSON.parse(discoveryData);
                const tableColumns = discovery.filter(
                  (item: any) => item.original_table === targetTable.replace("_stage1", "").replace("_stage2", "") || item.new_table === targetTable.replace("_stage1", "").replace("_stage2", "")
                );
                columnCount = tableColumns.length;
              }

              tableDetailsFromResults.push({
                name: targetTable,
                schema: "silver",
                row_count: rowCount,
                columns: columnCount,
              });
            } else {
            }
          }
        }

        if (tableDetailsFromResults.length > 0) {
          response.table_details = tableDetailsFromResults;
        } else {
        }
      }

      // Save execution results for Stage2 to use
      const executionKey = `kimball_wizard_v4_execution_stage1_${pipelineId}`;
      localStorage.setItem(executionKey, JSON.stringify(response));

      if (response.table_details && response.table_details.length > 0) {
        response.table_details.forEach((t: any, idx: number) => {
          console.log(`  ${idx + 1}. ${t.name}: ${t.row_count} rows`);
        });
      } else {
      }

      return response;
    } catch (error) {
      // NO FALLBACK - Backend must work!
      throw error;
    }
  },

  /**
   * Generate Stage2 transformations
   * Calls backend: POST /api/v1/demo/generate-stage2-transformations?pipeline_id=1&delete_existing=true
   */
  async generateStage2(pipelineId: string, deleteExisting: boolean = true): Promise<any> {
    try {
      // Call REAL backend endpoint (matches Postman Step 5)
      const response: any = await apiClient.post(`/api/v1/demo/generate-stage2-transformations?pipeline_id=${pipelineId}&delete_existing=${deleteExisting}`);

      // Check if transformations have sequences
      if (response.transformations && response.transformations.length > 0) {
        const firstTransform = response.transformations[0];
        if (firstTransform.sequences && firstTransform.sequences.length > 0) {
        } else {
        }
      }

      // If backend doesn't return sequences in generate response, fetch them separately
      let transformations = response.transformations || [];

      // MAP backend field names first
      transformations = transformations.map((t: any) => ({
        ...t,
        sequences: (t.sequences || t.statements || []).map((stmt: any) => ({
          sequence_number: stmt.sequence_number || stmt.execution_sequence,
          sql: stmt.sql || stmt.sql_statement || stmt.transformation_sql,
          description: stmt.description || stmt.statement_type,
          statement_type: stmt.statement_type,
        })),
      }));

      if (transformations.length > 0 && (!transformations[0].sequences || transformations[0].sequences.length === 0)) {

        try {
          // Fetch transformations WITH sequences from database
          const fetchResponse: any = await apiClient.get(`/api/v1/transform/transformations?stage=stage2&pipeline_id=${pipelineId}`);

          const fetchedTransformations = (fetchResponse && (fetchResponse.transformations || fetchResponse)) || [];

          // MAP backend field names: "statements" → "sequences"
          transformations = fetchedTransformations.map((t: any) => ({
            ...t,
            sequences: (t.sequences || t.statements || []).map((stmt: any) => ({
              sequence_number: stmt.sequence_number || stmt.execution_sequence,
              sql: stmt.sql || stmt.sql_statement || stmt.transformation_sql,
              description: stmt.description || stmt.statement_type,
              statement_type: stmt.statement_type,
            })),
          }));

          if (transformations.length > 0) {
          }
        } catch (fetchError) {
          console.error("[DISCOVER SERVICE] Failed to fetch transformations:", fetchError);
        }
      }

      // Save to localStorage for UI state
      if (transformations.length > 0) {
        const key = `kimball_wizard_v4_transformations_stage2_${pipelineId}`;
        localStorage.setItem(key, JSON.stringify({ transformations }));
      }

      return { ...response, transformations };
    } catch (error) {
      // NO FALLBACK - Backend must work!
      throw error;
    }
  },

  /**
   * Get Stage2 transformations (ALWAYS from localStorage)
   */
  async getStage2Transformations(pipelineId: string): Promise<any> {
    // ALWAYS use localStorage - no backend call
    const key = `kimball_wizard_v4_transformations_stage2_${pipelineId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : { transformations: [] };
  },

  /**
   * Save Stage2 transformations (ALWAYS localStorage)
   */
  async saveStage2Transformations(pipelineId: string, data: any): Promise<any> {
    // ALWAYS use localStorage
    const key = `kimball_wizard_v4_transformations_stage2_${pipelineId}`;
    localStorage.setItem(key, JSON.stringify(data));

    return { status: "success", message: "Transformations saved" };
  },

  /**
   * Execute Stage2 transformations
   * Calls backend: POST /api/v1/transform/transformations/execute/stage/stage2?pipeline_id=1&parallel=true
   */
  async executeStage2(pipelineId: string, parallel: boolean = true): Promise<any> {

    try {
      // Call REAL backend endpoint (matches Postman Step 6)
      const response: any = await apiClient.post(`/api/v1/transform/transformations/execute/stage/stage2?pipeline_id=${pipelineId}&parallel=${parallel}`);


      // Parse nested results structure if exists (same as Stage1)
      if (response.results && !response.table_details) {
        const tableDetailsFromResults = [];

        for (const [key, value] of Object.entries(response.results)) {
          if (typeof value === "object" && value !== null) {
            const result = value as any;

            // Try to find target_table from validation_details
            let targetTable = result.target_table;
            let rowCount = result.total_records_processed || 0;

            // METHOD 1: Try validation_details (Stage1 has this)
            if (!targetTable && result.execution_results) {
              const validationResult = result.execution_results.find((r: any) => r.validation_details);

              if (validationResult?.validation_details?.target_table) {
                const fullTableName = validationResult.validation_details.target_table;
                targetTable = fullTableName.includes(".") ? fullTableName.split(".").pop() : fullTableName;
                rowCount = validationResult.validation_details.target_count || rowCount;
              }
            }

            // METHOD 2: Parse from CREATE statement sql_preview (Stage2 uses this)
            if (!targetTable && result.execution_results) {
              const createResult = result.execution_results.find((r: any) => r.statement_type === "CREATE");

              if (createResult?.sql_preview) {
                // Parse "CREATE TABLE silver.calendar_stage2 ..."
                const match = createResult.sql_preview.match(/CREATE\s+TABLE\s+(?:silver\.)?(\w+)/i);
                if (match) {
                  targetTable = match[1];
                }
              }
            }

            if (targetTable) {
              // Get column count from discovery metadata (Stage2)
              const discoveryKey = `kimball_wizard_v4_discovery_${pipelineId}`;
              const discoveryData = localStorage.getItem(discoveryKey);
              let columnCount = 0;

              if (discoveryData) {
                const discovery = JSON.parse(discoveryData);
                const baseTableName = targetTable.replace("_stage1", "").replace("_stage2", "");
                const tableColumns = discovery.filter((item: any) => item.original_table === baseTableName || item.new_table === baseTableName);
                columnCount = tableColumns.length;
              }

              tableDetailsFromResults.push({
                name: targetTable,
                schema: "silver",
                row_count: rowCount,
                columns: columnCount,
              });
            } else {

            }
          }
        }

        if (tableDetailsFromResults.length > 0) {
          response.table_details = tableDetailsFromResults;
        } else {
        }
      }

      // Save execution results for Model phase to use
      const executionKey = `kimball_wizard_v4_execution_stage2_${pipelineId}`;
      localStorage.setItem(executionKey, JSON.stringify(response));

      if (response.table_details && response.table_details.length > 0) {
        response.table_details.forEach((t: any, idx: number) => {
        });
      } else {
      }

      return response;
    } catch (error) {
      // NO FALLBACK - Backend must work!
      throw error;
    }
  },
};
