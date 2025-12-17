/**
 * Demo Service - Testing and Demo Utilities
 *
 * Service layer for demo/testing operations.
 * Handles cleanup, reset, and demo-specific functionality.
 *
 * These endpoints are typically used for:
 * - Resetting the environment between demos
 * - Cleaning up test data
 * - Quick setup for demonstrations
 */

import { apiClient } from "./api";
import { API_URLS } from "./urls";

/**
 * Cleanup response
 */
export interface CleanupResponse {
  status: string;
  message: string;
  details?: {
    databases_cleaned?: string[];
    tables_dropped?: number;
    metadata_cleared?: boolean;
  };
}

/**
 * Pipeline initialization response
 */
export interface InitializePipelineResponse {
  status: string;
  message: string;
  pipeline_id: number;
  pipeline_name?: string;
  enabled?: boolean;
  latest_execution_status?: string;
  created_at?: string;
  timestamp?: string;
}

/**
 * Demo service - handles all demo/testing operations
 */
export const demoService = {
  /**
   * Cleanup all demo data and reset environment
   * POST /api/v1/demo/cleanup-all
   *
   * This endpoint:
   * - Drops all medallion tables (bronze, silver, gold)
   * - Clears metadata
   * - Resets transformations
   * - Prepares environment for fresh demo
   */
  async cleanupAll(): Promise<CleanupResponse> {
    try {
      const response = await apiClient.post<CleanupResponse>(API_URLS.DEMO.CLEANUP_ALL, {});
      return response;
    } catch (error) {
      console.error("[DEMO SERVICE] Failed to cleanup:", error);
      throw new Error("Unable to cleanup demo environment. Please check logs.");
    }
  },

  /**
   * Drop medallion tables (bronze, silver, gold)
   * POST /api/v1/demo/drop-medallion-tables
   *
   * Specifically drops data tables in medallion architecture layers
   */
  async dropMedallionTables(): Promise<CleanupResponse> {
    try {
      const response = await apiClient.post<CleanupResponse>(API_URLS.DEMO.DROP_MEDALLION_TABLES, {});
      return response;
    } catch (error) {
      console.error("[DEMO SERVICE] Failed to drop medallion tables:", error);
      throw new Error("Unable to drop medallion tables.");
    }
  },

  /**
   * Auto-generate Stage 2 transformations
   * POST /api/v1/demo/generate-stage2-transformations
   *
   * Automatically generates CDC (Change Data Capture) transformations for Stage 2
   *
   * @param pipelineId - Pipeline ID
   * @param deleteExisting - Whether to delete existing Stage 2 transformations first
   */
  async generateStage2Transformations(pipelineId: string | number, deleteExisting: boolean = true): Promise<any> {
    try {
      const response = await apiClient.post(`${API_URLS.DEMO.GENERATE_STAGE2}?pipeline_id=${pipelineId}&delete_existing=${deleteExisting}`, {});
      return response;
    } catch (error) {
      console.error("[DEMO SERVICE] Failed to generate Stage 2 transformations:", error);
      throw new Error("Unable to generate Stage 2 transformations.");
    }
  },

  /**
   * Initialize a new pipeline
   * POST /api/v1/pipeline/pipelines/initialize
   *
   * Creates a new pipeline with auto-generated ID
   */
  async initializePipeline(): Promise<InitializePipelineResponse> {
    try {
      const response = await apiClient.post<InitializePipelineResponse>(API_URLS.PIPELINES.INITIALIZE, {});
      return response;
    } catch (error) {
      console.error("[DEMO SERVICE] Failed to initialize pipeline:", error);
      throw new Error("Unable to initialize pipeline.");
    }
  },

  /**
   * Get next pipeline ID
   * GET /api/v1/acquire/next-pipeline-id
   *
   * Returns the next available pipeline ID
   */
  async getNextPipelineId(): Promise<{ pipeline_id: number }> {
    try {
      const response = await apiClient.get<{ pipeline_id: number }>(API_URLS.ACQUIRE.NEXT_PIPELINE_ID);
      return response;
    } catch (error) {
      console.error("[DEMO SERVICE] Failed to get next pipeline ID:", error);
      throw new Error("Unable to get next pipeline ID.");
    }
  },

  /**
   * Reset environment for fresh demo
   * Combines cleanup + initialize for quick reset
   */
  async resetForDemo(): Promise<{
    cleanup: CleanupResponse;
    pipeline: InitializePipelineResponse;
  }> {
    try {

      // Step 1: Cleanup all existing data
      const cleanup = await this.cleanupAll();

      // Step 2: Initialize new pipeline
      const pipeline = await this.initializePipeline();

      return { cleanup, pipeline };
    } catch (error) {
      console.error("[DEMO SERVICE] Failed to reset environment:", error);
      throw new Error("Unable to reset demo environment.");
    }
  },

  /**
   * Clear local storage data (client-side cleanup)
   * Useful for resetting wizard state
   */
  clearLocalStorage(pipelineId?: string): void {
    if (typeof window === "undefined") return;

    if (pipelineId) {
      // Clear specific pipeline data
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.includes(`wizard_v4_`) && key.includes(pipelineId)) {
          localStorage.removeItem(key);
        }
      });
    } else {
      // Clear all wizard data
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.includes("kimball_wizard_v4_") || key.includes("wizard_v4_")) {
          localStorage.removeItem(key);
        }
      });
    }
  },

  /**
   * Full reset: Backend cleanup + LocalStorage clear + Initialize
   * This is the most comprehensive reset available
   */
  async fullReset(): Promise<InitializePipelineResponse> {
    try {

      // Step 1: Clear local storage
      this.clearLocalStorage();

      // Step 2: Backend cleanup
      await this.cleanupAll();

      // Step 3: Initialize new pipeline
      const pipeline = await this.initializePipeline();

      return pipeline;
    } catch (error) {
      console.error("[DEMO SERVICE] Full reset failed:", error);
      throw new Error("Unable to complete full reset.");
    }
  },
};
