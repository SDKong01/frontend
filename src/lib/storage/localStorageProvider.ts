/**
 * KIMBALL Platform - LocalStorage Provider
 * 
 * Browser localStorage implementation for pipeline storage.
 * Used for development and demos. Production should use ClickHouse or AWS.
 */

import type { IStorageProvider, Pipeline, PipelineCreateInput, PipelineUpdateInput } from "./types";

const STORAGE_KEY = "kimball_pipelines";
const STORAGE_VERSION = "1.0";

export class LocalStorageProvider implements IStorageProvider {
  private initialized = false;

  /**
   * Initialize storage
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      // Check if localStorage is available
      if (typeof window === "undefined" || !window.localStorage) {
        throw new Error("localStorage is not available");
      }

      // Check if storage exists, if not create it with demo data
      const existing = localStorage.getItem(STORAGE_KEY);
      if (!existing) {
        const initialData = {
          version: STORAGE_VERSION,
          pipelines: [],
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
      }

      this.initialized = true;
    } catch (error) {
      console.error("[LocalStorage] Initialization failed:", error);
      throw error;
    }
  }

  /**
   * Get all pipelines
   */
  async getAll(): Promise<Pipeline[]> {
    await this.initialize();

    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) return [];

      const parsed = JSON.parse(data);
      return (parsed.pipelines || []).sort((a: Pipeline, b: Pipeline) => 
        new Date(b.modified_at).getTime() - new Date(a.modified_at).getTime()
      );
    } catch (error) {
      console.error("[LocalStorage] Failed to get all pipelines:", error);
      return [];
    }
  }

  /**
   * Get pipeline by ID
   */
  async getById(id: string): Promise<Pipeline | null> {
    await this.initialize();

    try {
      const pipelines = await this.getAll();
      return pipelines.find(p => p.id === id) || null;
    } catch (error) {
      console.error("[LocalStorage] Failed to get pipeline by ID:", error);
      return null;
    }
  }

  /**
   * Create new pipeline
   */
  async create(input: PipelineCreateInput): Promise<Pipeline> {
    await this.initialize();

    try {
      const pipelines = await this.getAll();

      const now = new Date().toISOString();
      const pipeline: Pipeline = {
        id: `${input.name.toLowerCase().replace(/\s+/g, "_")}_${Date.now()}`,
        name: input.name,
        description: input.description,
        connection_config: input.connection_config,
        selected_table: input.selected_table,
        columns: input.columns,
        transformations: input.transformations || [],
        erd_tables: input.erd_tables || [],
        hierarchies: input.hierarchies || [],
        deploy_config: input.deploy_config,
        cube_xml: input.cube_xml,
        created_at: now,
        modified_at: now,
      };

      pipelines.push(pipeline);

      const data = {
        version: STORAGE_VERSION,
        pipelines,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

      return pipeline;
    } catch (error) {
      console.error("[LocalStorage] Failed to create pipeline:", error);
      throw new Error("Failed to create pipeline in localStorage");
    }
  }

  /**
   * Update existing pipeline
   */
  async update(id: string, input: PipelineUpdateInput): Promise<Pipeline | null> {
    await this.initialize();

    try {
      const pipelines = await this.getAll();
      const index = pipelines.findIndex(p => p.id === id);

      if (index === -1) {
        return null;
      }

      const existing = pipelines[index];
      const updated: Pipeline = {
        ...existing,
        ...(input.name !== undefined && { name: input.name }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.connection_config !== undefined && { connection_config: input.connection_config }),
        ...(input.selected_table !== undefined && { selected_table: input.selected_table }),
        ...(input.columns !== undefined && { columns: input.columns }),
        ...(input.transformations !== undefined && { transformations: input.transformations }),
        ...(input.erd_tables !== undefined && { erd_tables: input.erd_tables }),
        ...(input.hierarchies !== undefined && { hierarchies: input.hierarchies }),
        ...(input.deploy_config !== undefined && { deploy_config: input.deploy_config }),
        ...(input.cube_xml !== undefined && { cube_xml: input.cube_xml }),
        modified_at: new Date().toISOString(),
      };

      pipelines[index] = updated;

      const data = {
        version: STORAGE_VERSION,
        pipelines,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

      return updated;
    } catch (error) {
      console.error("[LocalStorage] Failed to update pipeline:", error);
      throw new Error("Failed to update pipeline in localStorage");
    }
  }

  /**
   * Delete pipeline
   */
  async delete(id: string): Promise<boolean> {
    await this.initialize();

    try {
      const pipelines = await this.getAll();
      const filtered = pipelines.filter(p => p.id !== id);

      if (filtered.length === pipelines.length) {
        return false;
      }

      const data = {
        version: STORAGE_VERSION,
        pipelines: filtered,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

      return true;
    } catch (error) {
      console.error("[LocalStorage] Failed to delete pipeline:", error);
      throw new Error("Failed to delete pipeline from localStorage");
    }
  }

  /**
   * Clear all pipelines (for testing)
   */
  async clear(): Promise<void> {
    await this.initialize();
    
    const data = {
      version: STORAGE_VERSION,
      pipelines: [],
    };
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  /**
   * Import pipelines (bulk load)
   */
  async importPipelines(pipelines: Pipeline[]): Promise<void> {
    await this.initialize();

    const data = {
      version: STORAGE_VERSION,
      pipelines,
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
}

