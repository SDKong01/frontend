/**
 * Kainam KIMBALL Platform - Pipeline Service
 *
 * Service layer for managing saved pipelines (K-Tables).
 * Handles CRUD operations and export functionality.
 *
 * Updated: Now fetches from backend server instead of localStorage
 */

import { apiClient } from "./api";
import { API_URLS } from "./urls";
import { getStorageProvider } from "../../lib/storage";

/**
 * Pipeline interface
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
  status?: string;
}

/**
 * Pipeline creation request
 */
export interface PipelineCreateRequest {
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

/**
 * Pipeline update request
 */
export interface PipelineUpdateRequest {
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
 * Export response
 */
export interface ExportResponse {
  status: string;
  message: string;
  pipeline_id: string;
  xml: string;
  timestamp: string;
}

/**
 * Service for managing pipeline operations.
 * All API communication is encapsulated here.
 */
export const pipelineService = {
  /**
   * Get all saved pipelines from backend server
   * GET /api/v1/pipeline/pipelines
   */
  async getPipelines(): Promise<Pipeline[]> {
    try {
      // Try to fetch from backend first
      try {
        const response = await apiClient.get<any>(API_URLS.PIPELINES.LIST);

        // Backend returns: { status: "success", count: 3, pipelines: [...] }
        if (response.pipelines && Array.isArray(response.pipelines)) {
          const pipelines = response.pipelines.map((p: any) => ({
            id: p.id?.toString() || p.pipeline_id?.toString(),
            name: p.pipeline_name || p.name || "Untitled Pipeline",
            description: p.description || "",
            connection_config: {},
            selected_table: "",
            columns: [],
            transformations: p.transformations || [],
            erd_tables: [],
            hierarchies: [],
            deploy_config: {
              schedule_type: p.schedule_type,
              cron_expression: p.cron_expression,
              enabled: p.enabled,
              last_execution_status: p.last_execution_status || p.latest_execution_status,
            },
            cube_xml: p.cube_xml || p.xmla || undefined, // Include XMLA if available
            created_at: p.created_at,
            modified_at: p.updated_at || p.modified_at || p.created_at,
          }));

          return pipelines;
        }
      } catch (backendError) {
        console.warn("[PIPELINE SERVICE] ⚠️ Backend fetch failed, falling back to localStorage:", backendError);
      }

      // Fallback to localStorage
      const storage = getStorageProvider();
      return await storage.getAll();
    } catch (error) {
      console.error("[PIPELINE SERVICE] ❌ Failed to fetch pipelines:", error);
      throw new Error("Unable to load pipelines");
    }
  },

  /**
   * Get a specific pipeline by ID from backend server
   * GET /api/v1/pipeline/pipelines/{id}
   */
  async getPipeline(id: string): Promise<Pipeline> {
    try {
      // Try backend first
      try {
        const response = await apiClient.get<any>(API_URLS.PIPELINES.BY_ID(id));

        // Map backend response to frontend Pipeline interface
        return {
          id: response.id?.toString() || response.pipeline_id?.toString(),
          name: response.pipeline_name || response.name || "Untitled Pipeline",
          description: response.description || "",
          connection_config: {},
          selected_table: "",
          columns: [],
          transformations: response.transformations || [],
          erd_tables: [],
          hierarchies: [],
          deploy_config: {
            schedule_type: response.schedule_type,
            cron_expression: response.cron_expression,
            enabled: response.enabled,
            last_execution_status: response.last_execution_status || response.latest_execution_status,
          },
          created_at: response.created_at,
          modified_at: response.updated_at || response.modified_at || response.created_at,
        };
      } catch (backendError) {
        console.warn("[PIPELINE SERVICE] ⚠️ Backend fetch failed, trying localStorage:", backendError);
      }

      // Fallback to localStorage
      const storage = getStorageProvider();
      const pipeline = await storage.getById(id);
      if (!pipeline) {
        throw new Error(`Pipeline ${id} not found`);
      }
      return pipeline;
    } catch (error) {
      // Only log as error if it's not a "not found" error
      const isNotFound = error instanceof Error && error.message.includes("not found");
      if (isNotFound) {
      } else {
      }
      throw error instanceof Error ? error : new Error(`Unable to load pipeline ${id}`);
    }
  },

  /**
   * Create a new pipeline
   */
  async createPipeline(data: PipelineCreateRequest): Promise<Pipeline> {
    try {
      const storage = getStorageProvider();
      return await storage.create(data);
    } catch (error) {
      console.error("Failed to create pipeline:", error);
      throw new Error("Unable to create pipeline");
    }
  },

  /**
   * Update an existing pipeline on backend server
   * PUT /api/v1/pipeline/pipelines/{id}
   */
  async updatePipeline(id: string, data: PipelineUpdateRequest): Promise<Pipeline> {
    try {

      // Try backend first
      try {
        const response = await apiClient.put<any>(API_URLS.PIPELINES.UPDATE(id), {
          pipeline_name: data.name,
          description: data.description,
          schedule_type: data.deploy_config?.schedule_type,
          enabled: data.deploy_config?.enabled,
        });

        // Map response to Pipeline interface
        return {
          id: response.id?.toString() || id,
          name: response.pipeline_name || data.name || "Untitled",
          description: response.description || data.description || "",
          connection_config: {},
          selected_table: "",
          columns: [],
          transformations: [],
          erd_tables: [],
          hierarchies: [],
          created_at: response.created_at || new Date().toISOString(),
          modified_at: response.updated_at || new Date().toISOString(),
        };
      } catch (backendError) {
        console.warn("[PIPELINE SERVICE] ⚠️ Backend update failed, using localStorage:", backendError);
      }

      // Fallback to localStorage
      const storage = getStorageProvider();
      const updated = await storage.update(id, data);
      if (!updated) {
        throw new Error(`Pipeline ${id} not found`);
      }
      return updated;
    } catch (error) {
      // Only log as error if it's not a "not found" error
      const isNotFound = error instanceof Error && error.message.includes("not found");
      if (isNotFound) {
      } else {
      }
      throw error instanceof Error ? error : new Error(`Unable to update pipeline ${id}`);
    }
  },

  /**
   * Delete a pipeline from backend server
   * DELETE /api/v1/pipeline/pipelines/{id}
   */
  async deletePipeline(id: string): Promise<{ status: string; message: string }> {
    try {
      // Try backend first
      try {
        await apiClient.delete(API_URLS.PIPELINES.DELETE(id));

        return {
          status: "success",
          message: `Pipeline ${id} deleted successfully`,
        };
      } catch (backendError) {
        console.warn("[PIPELINE SERVICE] ⚠️ Backend delete failed, trying localStorage:", backendError);
      }

      // Fallback to localStorage
      const storage = getStorageProvider();
      const deleted = await storage.delete(id);

      if (!deleted) {
        throw new Error(`Pipeline ${id} not found`);
      }

      return {
        status: "success",
        message: `Pipeline deleted from localStorage`,
      };
    } catch (error) {
      // Only log as error if it's not a "not found" error
      const isNotFound = error instanceof Error && error.message.includes("not found");
      if (isNotFound) {
      } else {
      }
      throw error instanceof Error ? error : new Error(`Unable to delete pipeline ${id}`);
    }
  },

  /**
   * Export pipeline to SENNA (Data Science platform)
   */
  async exportToSenna(id: string): Promise<ExportResponse> {
    try {
      const storage = getStorageProvider();
      const pipeline = await storage.getById(id);

      if (!pipeline) {
        throw new Error(`Pipeline ${id} not found`);
      }

      // Generate SENNA-compatible XML
      const sennaXml = this.generateSennaXML(pipeline);

      return {
        status: "success",
        message: `Pipeline '${pipeline.name}' exported to SENNA format`,
        pipeline_id: id,
        xml: sennaXml,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error(`Failed to export pipeline ${id} to SENNA:`, error);
      throw new Error(`Unable to export pipeline to SENNA`);
    }
  },

  /**
   * Export pipeline to MONZA (OLAP engine)
   */
  async exportToMonza(id: string): Promise<ExportResponse> {
    try {
      const storage = getStorageProvider();
      const pipeline = await storage.getById(id);

      if (!pipeline) {
        console.warn(`[PIPELINE SERVICE] Pipeline ${id} not found for MONZA export`);
        throw new Error(`Pipeline ${id} not found`);
      }

      // Use cube XML or generate MONZA-compatible XML
      const monzaXml = pipeline.cube_xml || this.generateMonzaXML(pipeline);

      return {
        status: "success",
        message: `Pipeline '${pipeline.name}' exported to MONZA format`,
        pipeline_id: id,
        xml: monzaXml,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error(`Failed to export pipeline ${id} to MONZA:`, error);
      throw new Error(`Unable to export pipeline to MONZA`);
    }
  },

  /**
   * Generate SENNA-compatible XML
   */
  generateSennaXML(pipeline: Pipeline): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<SennaDataPipeline>
  <Pipeline id="${pipeline.id}" name="${pipeline.name}">
    <Description>${pipeline.description || "No description"}</Description>
    <Source>
      <Table>${pipeline.selected_table}</Table>
      <CreatedAt>${pipeline.created_at}</CreatedAt>
    </Source>
    <Columns count="${pipeline.columns.length}">
      ${pipeline.columns.map(col => `<Column name="${(col as Record<string, unknown>).name}" type="${(col as Record<string, unknown>).type}" />`).join("\n      ")}
    </Columns>
    <Transformations count="${pipeline.transformations.length}">
      ${pipeline.transformations.map(t => `<Transformation stage="${(t as Record<string, unknown>).stage}" />`).join("\n      ")}
    </Transformations>
  </Pipeline>
</SennaDataPipeline>`;
  },

  /**
   * Generate MONZA-compatible XML
   */
  generateMonzaXML(pipeline: Pipeline): string {
    return (
      pipeline.cube_xml ||
      `<?xml version="1.0" encoding="UTF-8"?>
<MonzaCube>
  <Cube name="${pipeline.name}_cube">
    <Description>${pipeline.description || "No description"}</Description>
    <FactTable>${pipeline.selected_table}</FactTable>
    <Dimensions count="${pipeline.hierarchies.length}">
      ${pipeline.hierarchies.map(h => `<Dimension name="${(h as Record<string, unknown>).name}" />`).join("\n      ")}
    </Dimensions>
    <Measures count="${pipeline.columns.filter(c => (c as Record<string, unknown>).isMeasure).length}">
      ${pipeline.columns
        .filter(c => (c as Record<string, unknown>).isMeasure)
        .map(m => `<Measure name="${(m as Record<string, unknown>).name}" type="${(m as Record<string, unknown>).type}" />`)
        .join("\n      ")}
    </Measures>
  </Cube>
</MonzaCube>`
    );
  },

  /**
   * Download XML file
   */
  downloadXML(xml: string, filename: string): void {
    const blob = new Blob([xml], { type: "application/xml" });
    const url = globalThis.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    globalThis.URL.revokeObjectURL(url);
  },
};
