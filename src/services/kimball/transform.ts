/**
 * Kainam KIMBALL Platform - Transform Phase Service
 *
 * Service layer for Phase 3: ELT Transformations
 * Handles transformation management and execution.
 */

import { apiClient } from "./api";
import { API_URLS } from "./urls";

/**
 * Transformation interface
 */
export interface Transformation {
  transformation_id: number;
  transformation_name: string;
  transformation_stage: string;
  transformation_schema_name: string;
  dependencies: string[];
  execution_frequency: string;
  execution_sequence: number;
  statement_type: string;
  sql_data: string;
}

/**
 * Transformation execution result
 */
export interface TransformationResult {
  success: boolean;
  message: string;
  rows_affected?: number;
  execution_time?: number;
  errors?: any[];
}

/**
 * Transform service - handles all transformation operations
 */
export const transformService = {
  /**
   * Get transformation status
   */
  async getStatus(): Promise<any> {
    try {
      return await apiClient.get(API_URLS.TRANSFORM.STATUS);
    } catch (error) {
      console.error("Failed to get transform status:", error);
      throw new Error("Unable to load transformation status.");
    }
  },

  /**
   * Get all transformations
   */
  async getTransformations(stage?: number): Promise<Transformation[]> {
    try {
      const url = stage ? `${API_URLS.TRANSFORM.TRANSFORMATIONS}?stage=${stage}` : API_URLS.TRANSFORM.TRANSFORMATIONS;

      return await apiClient.get<Transformation[]>(url);
    } catch (error) {
      console.error("Failed to fetch transformations:", error);
      throw new Error("Unable to load transformations.");
    }
  },

  /**
   * Get transformation by name
   */
  async getTransformationByYName(name: string): Promise<Transformation> {
    try {
      return await apiClient.get<Transformation>(API_URLS.TRANSFORM.TRANSFORMATION_BY_NAME(name));
    } catch (error) {
      console.error(`Failed to fetch transformation ${name}:`, error);
      throw new Error(`Unable to load transformation: ${name}`);
    }
  },

  /**
   * Execute transformation
   */
  async executeTransformation(name: string, stage?: string): Promise<TransformationResult> {
    try {
      const url = API_URLS.TRANSFORM.EXECUTE_TRANSFORMATION(name);
      const urlWithStage = stage ? `${url}?stage=${stage}` : url;
      return await apiClient.post<TransformationResult>(urlWithStage);
    } catch (error) {
      console.error(`Failed to execute transformation ${name}:`, error);
      throw new Error(`Transformation execution failed: ${name}`);
    }
  },

  /**
   * Execute all transformations for a stage
   */
  async executeStage(stage: number): Promise<TransformationResult> {
    try {
      return await apiClient.post<TransformationResult>(API_URLS.TRANSFORM.EXECUTE_STAGE(stage));
    } catch (error) {
      console.error(`Failed to execute stage ${stage}:`, error);
      throw new Error(`Stage ${stage} execution failed.`);
    }
  },

  /**
   * Generate Stage 1 transformations from discovery metadata
   */
  async generateStage1(): Promise<any> {
    try {
      return await apiClient.post(API_URLS.TRANSFORM.GENERATE_STAGE1);
    } catch (error) {
      console.error("Failed to generate Stage 1 transformations:", error);
      throw new Error("Unable to generate Stage 1 transformations.");
    }
  },

  /**
   * Alias for generateStage1 (used by wizard-v2)
   */
  async generateStage1FromDiscovery(): Promise<any> {
    return this.generateStage1();
  },

  /**
   * Get transformations with query parameters
   */
  async getTransformationsByParams(params?: { stage?: string; status?: string }): Promise<any[]> {
    try {
      const queryString = params ? `?${new URLSearchParams(params as any).toString()}` : "";
      const url = `${API_URLS.TRANSFORM.TRANSFORMATIONS}${queryString}`;
      return await apiClient.get<any[]>(url);
    } catch (error) {
      console.error("Failed to fetch transformations:", error);
      throw new Error("Unable to load transformations.");
    }
  },

  /**
   * Execute stage with parallel option
   */
  async executeStageWithParallel(stage: string, parallel: boolean = false): Promise<any> {
    try {
      const url = `${API_URLS.TRANSFORM.TRANSFORMATIONS}/execute/stage/${stage}${parallel ? "?parallel=true" : ""}`;
      return await apiClient.post<any>(url);
    } catch (error) {
      console.error(`Failed to execute stage ${stage}:`, error);
      throw new Error(`Stage ${stage} execution failed.`);
    }
  },

  /**
   * Execute transformations in parallel
   */
  async executeParallel(transformationNames: string[]): Promise<any> {
    try {
      return await apiClient.post(API_URLS.TRANSFORM.EXECUTE_PARALLEL, {
        transformation_names: transformationNames,
      });
    } catch (error) {
      console.error("Failed to execute parallel transformations:", error);
      throw new Error("Parallel transformation execution failed.");
    }
  },
};
