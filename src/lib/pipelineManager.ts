/**
 * KIMBALL Pipeline Manager
 *
 * Enterprise-grade pipeline management with localStorage
 * Handles full CRUD operations for pipelines
 */

export interface Pipeline {
  id: string;
  name: string;
  description: string;
  status: "draft" | "configured" | "deployed" | "running" | "paused" | "error";
  created_at: string;
  updated_at: string;
  deployed_at?: string;
  last_executed_at?: string;

  // Configuration
  schedule_type?: "manual" | "time_based" | "event_based";
  cron_expression?: string;
  enabled: boolean;

  // Metadata
  data_sources: string[];
  tables_count: number;
  transformations_count: number;

  // Stats
  total_executions?: number;
  last_execution_status?: "success" | "failed" | "running";
}

const PIPELINES_KEY = "kimball_pipelines_registry";

export const pipelineManager = {
  /**
   * Get all pipelines from localStorage
   */
  getAll(): Pipeline[] {
    try {
      const stored = localStorage.getItem(PIPELINES_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error("[PIPELINE MANAGER] Error loading pipelines:", error);
      return [];
    }
  },

  /**
   * Get single pipeline by ID
   */
  get(id: string): Pipeline | null {
    const pipelines = this.getAll();
    return pipelines.find(p => p.id === id) || null;
  },

  /**
   * Create new pipeline
   */
  create(data: Partial<Pipeline>): Pipeline {
    const pipelines = this.getAll();

    // Auto-generate ID if not provided
    const existingIds = pipelines.map(p => parseInt(p.id)).filter(id => !isNaN(id));
    const nextId = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;

    const newPipeline: Pipeline = {
      id: data.id || String(nextId),
      name: data.name || `Pipeline ${nextId}`,
      description: data.description || "Created via Pipeline Studio",
      status: "draft",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      enabled: data.enabled ?? true,
      data_sources: data.data_sources || [],
      tables_count: 0,
      transformations_count: 0,
      total_executions: 0,
    };

    pipelines.push(newPipeline);
    localStorage.setItem(PIPELINES_KEY, JSON.stringify(pipelines));

    return newPipeline;
  },

  /**
   * Update existing pipeline
   */
  update(id: string, data: Partial<Pipeline>): Pipeline | null {
    const pipelines = this.getAll();
    const index = pipelines.findIndex(p => p.id === id);

    if (index === -1) {
      console.warn(`[PIPELINE MANAGER] Pipeline ${id} not found`);
      return null;
    }

    pipelines[index] = {
      ...pipelines[index],
      ...data,
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem(PIPELINES_KEY, JSON.stringify(pipelines));

    return pipelines[index];
  },

  /**
   * Delete pipeline
   */
  delete(id: string): boolean {
    const pipelines = this.getAll();
    const filtered = pipelines.filter(p => p.id !== id);

    if (filtered.length === pipelines.length) {
      console.warn(`[PIPELINE MANAGER] Pipeline ${id} not found`);
      return false;
    }

    localStorage.setItem(PIPELINES_KEY, JSON.stringify(filtered));

    // Clean up related data
    this.cleanupPipelineData(id);

    return true;
  },

  /**
   * Mark pipeline as deployed
   */
  markDeployed(id: string, config: any): Pipeline | null {
    return this.update(id, {
      status: "deployed",
      deployed_at: new Date().toISOString(),
      schedule_type: config.schedule_type,
      cron_expression: config.cron_expression,
      enabled: config.enabled,
    });
  },

  /**
   * Record pipeline execution
   */
  recordExecution(id: string, success: boolean): Pipeline | null {
    const pipeline = this.get(id);
    if (!pipeline) return null;

    return this.update(id, {
      last_executed_at: new Date().toISOString(),
      last_execution_status: success ? "success" : "failed",
      total_executions: (pipeline.total_executions || 0) + 1,
    });
  },

  /**
   * Get pipeline statistics
   */
  getStats(id: string): any {
    const stages = ["stage0", "stage1", "stage2", "stage3", "stage4"];
    let totalTransformations = 0;
    let totalSequences = 0;
    const dataSources = new Set<string>();

    stages.forEach(stage => {
      const key = `kimball_wizard_v4_transformations_${stage}_${id}`;
      const stored = localStorage.getItem(key);

      if (stored) {
        const data = JSON.parse(stored);
        const transformations = data.transformations || [];
        totalTransformations += transformations.length;
        totalSequences += transformations.reduce((sum: number, t: any) => sum + (t.sequences?.length || 0), 0);
      }
    });

    // Get data sources from contracts
    const contractsKey = `kimball_wizard_v4_contracts_${id}`;
    const contractsData = localStorage.getItem(contractsKey);
    if (contractsData) {
      const contracts = JSON.parse(contractsData);
      if (Array.isArray(contracts)) {
        contracts.forEach(c => {
          if (c.data_source_id) dataSources.add(c.data_source_id);
        });
      }
    }

    return {
      transformations_count: totalTransformations,
      sequences_count: totalSequences,
      data_sources: Array.from(dataSources),
    };
  },

  /**
   * Clean up all pipeline-related data from localStorage
   */
  cleanupPipelineData(id: string): void {
    const keysToDelete = [
      `kimball_wizard_v4_pipeline_${id}`,
      `kimball_wizard_v4_discovery_${id}`,
      `kimball_wizard_v4_transformations_stage0_${id}`,
      `kimball_wizard_v4_transformations_stage1_${id}`,
      `kimball_wizard_v4_transformations_stage2_${id}`,
      `kimball_wizard_v4_transformations_stage3_${id}`,
      `kimball_wizard_v4_transformations_stage4_${id}`,
      `kimball_wizard_v4_erd_${id}`,
      `kimball_wizard_v4_hierarchies_${id}`,
      `kimball_wizard_v4_recommendations_${id}`,
      `kimball_wizard_v4_deployments_${id}`,
      `kimball_wizard_v4_contracts_${id}`,
    ];

    keysToDelete.forEach(key => localStorage.removeItem(key));
  },

  /**
   * Export pipeline configuration
   */
  export(id: string): any {
    const pipeline = this.get(id);
    if (!pipeline) return null;

    const data: any = { pipeline };

    // Collect all related data
    const stages = ["stage0", "stage1", "stage2", "stage3", "stage4"];
    stages.forEach(stage => {
      const key = `kimball_wizard_v4_transformations_${stage}_${id}`;
      const stored = localStorage.getItem(key);
      if (stored) data[stage] = JSON.parse(stored);
    });

    return data;
  },

  /**
   * Import pipeline configuration
   */
  import(data: any): Pipeline | null {
    if (!data.pipeline) return null;

    const pipeline = this.create(data.pipeline);

    // Restore all related data
    const stages = ["stage0", "stage1", "stage2", "stage3", "stage4"];
    stages.forEach(stage => {
      if (data[stage]) {
        const key = `kimball_wizard_v4_transformations_${stage}_${pipeline.id}`;
        localStorage.setItem(key, JSON.stringify(data[stage]));
      }
    });

    return pipeline;
  },
};
