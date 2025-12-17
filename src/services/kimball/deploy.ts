/**
 * Deploy Service - Pipeline deployment and scheduling
 *
 * Handles the final phase of pipeline creation where the complete
 * pipeline configuration is saved and can be executed.
 *
 * BACKEND: READ-ONLY (can't save or execute)
 * CLIENT: All deploy and execute operations are simulated
 *
 * Key Concept: Pipeline Hierarchy
 * Pipeline → Stage → Transformation → Sequence
 */

import { apiClient } from "./api";
import { API_URLS } from "./urls";
import { USE_LOCAL_STORAGE, localDeploymentStorage } from "@/lib/wizardStorage";

export const deployService = {
  /**
   * Deploy a pipeline (CLIENT-SIDE - backend can't write)
   */
  async deployPipeline(pipelineId: string, config: any) {
    // Always use client-side storage
    return localDeploymentStorage.deploy(pipelineId, config);
  },

  /**
   * Execute a pipeline - tries backend first, falls back to client-side
   * POST /api/v1/pipeline/pipelines/{id}/execute
   */
  async executePipeline(pipelineId: string, options?: { parallel?: boolean; force?: boolean; execute_stages?: number[] | null }) {

    try {
      // Try backend execution first
      if (!USE_LOCAL_STORAGE) {
        const payload = {
          force: options?.force || false,
          execute_stages: options?.execute_stages || null,
        };

        const response = await apiClient.post(API_URLS.PIPELINES.EXECUTE(pipelineId), payload);
        const executionSummary = {
          stages_executed: 0,
          transformations_executed: 0,
          sequences_executed: 0,
          tables_created: [] as string[],
          rows_processed: 0,
          execution_time_seconds: 0,
          data_flow: "",
        };

        // Aggregate data from all stages
        const stages = ["stage0", "stage1", "stage2", "stage3", "stage4"];
        const dataFlow: string[] = [];

        for (const stage of stages) {
          const stageKey = `kimball_wizard_v4_execution_${stage}_${pipelineId}`;
          const stageData = localStorage.getItem(stageKey);

          if (stageData) {
            try {
              const execution = JSON.parse(stageData);

              if (execution.status === "success") {
                executionSummary.stages_executed++;
                executionSummary.transformations_executed += execution.transformations_executed || 0;
                executionSummary.sequences_executed += execution.total_statements_executed || 0;
                executionSummary.rows_processed += execution.total_records_processed || 0;
                executionSummary.execution_time_seconds += execution.total_execution_time || 0;

                // Add tables from this stage
                if (execution.table_details && Array.isArray(execution.table_details)) {
                  execution.table_details.forEach((table: any) => {
                    if (table.table_name) {
                      const fullName = `${table.schema || "unknown"}.${table.table_name}`;
                      executionSummary.tables_created.push(fullName);
                    }
                  });
                }

                // Build data flow
                const stageName = stage.replace("stage", "Stage ");
                dataFlow.push(stageName);
              }
            } catch (e) {
              console.warn(`[DEPLOY SERVICE] Could not parse ${stage} execution data:`, e);
            }
          }
        }

        executionSummary.data_flow = dataFlow.join(" → ");

        // Enhance response with execution_summary
        // Cast response to any so it can be safely spread when its static type is not an object
        const enhancedResponse = {
          ...(response as any),
          execution_summary: executionSummary,
        };

        return enhancedResponse;
      }
    } catch (error: any) {

      // NO FALLBACK - Backend must work!
      throw error;
    }
  },

  /**
   * Get pipeline details
   * GET /api/v1/pipeline/pipelines/{id}
   */
  async getPipeline(pipelineId: string) {
    try {
      const response = await apiClient.get(API_URLS.PIPELINES.GET_PIPELINE(pipelineId));
      return response;
    } catch (error) {
      console.error("[DEPLOY SERVICE] Failed to get pipeline:", error);
      // Fallback to localStorage
      return this.getDeployment(pipelineId);
    }
  },

  /**
   * Update pipeline configuration
   * PUT /api/v1/pipeline/pipelines/{id}
   */
  async updatePipeline(
    pipelineId: string,
    data: {
      pipeline_name?: string;
      description?: string;
      schedule_type?: string;
      enabled?: boolean;
      latest_execution_status?: string;
      cube_xml?: string;
    }
  ) {
    try {
      const response = await apiClient.put(API_URLS.PIPELINES.UPDATE_PIPELINE(pipelineId), data);

      return response;
    } catch (error: any) {

      // Log validation errors if present
      if (Array.isArray(error?.message)) {
        error.message.forEach((err: any, idx: number) => {
          console.error(`  ${idx + 1}.`, err);
        });
      } else if (Array.isArray(error?.details?.detail)) {
        console.error("FastAPI Validation Errors:");
        error.details.detail.forEach((err: any, idx: number) => {
          console.error(`  ${idx + 1}. Field: ${err.loc?.join(".")}, Message: ${err.msg}`);
        });
      }
      // Fallback to localStorage
      return this.updateDeployment(pipelineId, data);
    }
  },

  /**
   * Get deployment configuration (from localStorage)
   */
  async getDeployment(pipelineId: string) {
    const key = `kimball_wizard_v4_deployments_${pipelineId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  },

  /**
   * Update deployment configuration (CLIENT-SIDE)
   */
  async updateDeployment(pipelineId: string, config: any) {
    const key = `kimball_wizard_v4_deployments_${pipelineId}`;
    const existing = localStorage.getItem(key);
    const updated = existing ? { ...JSON.parse(existing), ...config } : config;
    localStorage.setItem(key, JSON.stringify(updated));
    return { status: "success", message: "Deployment updated" };
  },

  /**
   * Delete deployment (CLIENT-SIDE)
   */
  async deleteDeployment(pipelineId: string) {
    const key = `kimball_wizard_v4_deployments_${pipelineId}`;
    localStorage.removeItem(key);
    return { status: "success", message: "Deployment deleted" };
  },

  /**
   * Pause pipeline execution (CLIENT-SIDE)
   */
  async pausePipeline() {
    return { status: "success", message: "Pipeline paused" };
  },

  /**
   * Resume pipeline execution (CLIENT-SIDE)
   */
  async resumePipeline() {
    return { status: "success", message: "Pipeline resumed" };
  },

  /**
   * Get pipeline execution history (from localStorage)
   */
  async getExecutionHistory(pipelineId: string) {
    const key = `kimball_wizard_v4_execution_history_${pipelineId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : { executions: [] };
  },

  /**
   * Get specific execution details (from localStorage)
   */
  async getExecutionDetails(executionId: string) {
    const key = `kimball_wizard_v4_execution_${executionId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  },

  /**
   * Get execution logs (CLIENT-SIDE simulation)
   */
  async getExecutionLogs() {
    return {
      status: "success",
      logs: [
        { timestamp: new Date().toISOString(), level: "INFO", message: "Pipeline execution started" },
        { timestamp: new Date().toISOString(), level: "INFO", message: "Stage 0 completed" },
        { timestamp: new Date().toISOString(), level: "SUCCESS", message: "All stages completed" },
      ],
    };
  },

  /**
   * Retry failed execution (CLIENT-SIDE simulation)
   */
  async retryExecution() {
    return { status: "success", message: "Execution retried" };
  },

  /**
   * Schedule pipeline execution (CLIENT-SIDE)
   */
  async schedulePipeline(pipelineId: string, schedule: any) {
    const key = `kimball_wizard_v4_schedule_${pipelineId}`;
    localStorage.setItem(key, JSON.stringify(schedule));
    return { status: "success", message: "Pipeline scheduled", schedule };
  },

  /**
   * Get deployment status (from localStorage)
   */
  async getDeploymentStatus(pipelineId: string) {
    const key = `kimball_wizard_v4_deployments_${pipelineId}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      const deployment = JSON.parse(stored);
      return {
        status: "success",
        pipeline_id: pipelineId,
        state: deployment.enabled ? "running" : "stopped",
        last_execution: new Date().toISOString(),
      };
    }
    return { status: "success", state: "not_deployed" };
  },

  /**
   * Get list of all schedules (from localStorage)
   */
  async getSchedules() {
    const schedules: any[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith("kimball_wizard_v4_schedule_")) {
        const value = localStorage.getItem(key);
        if (value) schedules.push(JSON.parse(value));
      }
    }
    return { status: "success", schedules };
  },

  /**
   * Get monitoring metrics (CLIENT-SIDE simulation)
   */
  async getMonitoringMetrics() {
    return {
      status: "success",
      metrics: {
        total_pipelines: 1,
        active_executions: 0,
        completed_today: 0,
        avg_execution_time: "0s",
      },
    };
  },
};
