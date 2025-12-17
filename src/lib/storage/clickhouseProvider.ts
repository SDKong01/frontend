/**
 * KIMBALL Platform - ClickHouse Storage Provider
 * 
 * ClickHouse implementation for production pipeline storage.
 * Used when backend API is available.
 * 
 * Status: PREPARED FOR FUTURE USE
 */

import type { IStorageProvider, Pipeline, PipelineCreateInput, PipelineUpdateInput } from "./types";
import { apiClient } from "@/services/kimball/api";
import { API_URLS } from "@/services/kimball/urls";

export class ClickHouseProvider implements IStorageProvider {
  private initialized = false;

  /**
   * Initialize ClickHouse connection
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Test connection to backend
      await apiClient.get(API_URLS.HEALTH);
      this.initialized = true;
    } catch (error) {
      console.error("[ClickHouse] Initialization failed:", error);
      throw new Error("ClickHouse backend not available");
    }
  }

  /**
   * Get all pipelines from ClickHouse via backend API
   */
  async getAll(): Promise<Pipeline[]> {
    await this.initialize();
    return await apiClient.get<Pipeline[]>(API_URLS.PIPELINES.LIST);
  }

  /**
   * Get pipeline by ID from ClickHouse
   */
  async getById(id: string): Promise<Pipeline | null> {
    await this.initialize();
    
    try {
      return await apiClient.get<Pipeline>(API_URLS.PIPELINES.BY_ID(id));
    } catch (error) {
      console.error("[ClickHouse] Pipeline not found:", error);
      return null;
    }
  }

  /**
   * Create pipeline in ClickHouse
   */
  async create(input: PipelineCreateInput): Promise<Pipeline> {
    // await this.initialize();
    return await apiClient.post<Pipeline>(API_URLS.PIPELINES.CREATE, input);
  }

  /**
   * Update pipeline in ClickHouse
   */
  async update(id: string, input: PipelineUpdateInput): Promise<Pipeline | null> {
    await this.initialize();
    
    try {
      return await apiClient.put<Pipeline>(API_URLS.PIPELINES.UPDATE(id), input);
    } catch (error) {
      console.error("[ClickHouse] Failed to update pipeline:", error);
      return null;
    }
  }

  /**
   * Delete pipeline from ClickHouse
   */
  async delete(id: string): Promise<boolean> {
    await this.initialize();
    
    try {
      await apiClient.delete(API_URLS.PIPELINES.DELETE(id));
      return true;
    } catch (error) {
      console.error("[ClickHouse] Failed to delete pipeline:", error);
      return false;
    }
  }
}

