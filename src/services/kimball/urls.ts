/**
 * Kainam KIMBALL Platform - API URL Configuration
 *
 * Centralized URL management for all API endpoints.
 * Uses environment variables for base URL configuration.
 */

import { env, getApiUrl } from "@/lib/env";

/**
 * Base API configuration
 * Uses environment variables ONLY - NO HARDCODED CREDENTIALS
 */
export const API_CONFIG = {
  BASE_URL: env.KIMBALL_API_URL || "http://localhost:8000",
  BASE_PATH: env.API_BASE_PATH || "/api/v1",
  TIMEOUT: 1200000, // 2 minutes instead of default 30 seconds
  API_KEY: env.API_KEY, // From NEXT_PUBLIC_API_KEY env var
} as const;

// Debug log
if (typeof window !== "undefined") {
  console.log("🔧 [URLS] API_CONFIG:", {
    BASE_URL: API_CONFIG.BASE_URL,
    BASE_PATH: API_CONFIG.BASE_PATH,
    FULL_URL: `${API_CONFIG.BASE_URL}${API_CONFIG.BASE_PATH}`,
  });
}

/**
 * API endpoint URLs
 * All URLs are constructed from environment variables
 */
export const API_URLS = {
  // Base
  HEALTH: getApiUrl("health"),

  // Admin (Data Sources Management)
  ADMIN: {
    DATASOURCES: getApiUrl("admin/datasources"),
    DATASOURCE_BY_ID: (id: string) => getApiUrl(`acquire/datasources/${id}`),
  },

  // Acquire Phase
  ACQUIRE: {
    DATASOURCES: getApiUrl("acquire/datasources"), // Alias to ADMIN.DATASOURCES
    DATASOURCE_BY_ID: (id: string) => getApiUrl(`acquire/datasources/${id}`), // Alias
    TEST_CONNECTION: (id: string) => getApiUrl(`acquire/test/${id}`),
    CONNECT: (id: string) => getApiUrl(`acquire/connect/${id}`),
    EXTRACT: (id: string) => getApiUrl(`acquire/extract/${id}`),
    LOAD: (id: string) => getApiUrl(`acquire/load/${id}`),
    EXPLORE_STORAGE: (id: string) => getApiUrl(`acquire/explore/storage/${id}`),
    EXPLORE_DATABASE: (id: string) => getApiUrl(`acquire/explore/database/${id}`),
    CONTRACTS: getApiUrl("acquire/contracts"),
    CONTRACT_BY_ID: (id: string) => getApiUrl(`acquire/contracts/${id}`),
    CONTRACT_FROM_EXTRACT: getApiUrl("acquire/contracts/from-extract"),
    CONTRACT_EXECUTE: (id: string) => getApiUrl(`acquire/contracts/${id}/execute`),
    NEXT_PIPELINE_ID: getApiUrl("acquire/next-pipeline-id"),
  },

  // Discover Phase
  DISCOVER: {
    ANALYZE: getApiUrl("discover/analyze"),
    METADATA: getApiUrl("discover/metadata"),
    METADATA_EDIT: getApiUrl("discover/metadata/edit"),
    CATALOG: (catalogId: string) => getApiUrl(`discover/catalog/${catalogId}`),
    QUALITY: getApiUrl("discover/quality"),
    RELATIONSHIPS: getApiUrl("discover/relationships"),
    STORE_METADATA: getApiUrl("discover/store/discover-metadata"),
    INTELLIGENT_INFERENCE: getApiUrl("discover/test/intelligent-inference"),
    LEARN_CORRECTION: getApiUrl("discover/learn/correction"),
  },

  // Transform Phase
  TRANSFORM: {
    STATUS: getApiUrl("transform/status"),
    TRANSFORMATIONS: getApiUrl("transform/transformations"),
    TRANSFORMATION_BY_NAME: (name: string) => getApiUrl(`transform/transformations/${name}`),
    EXECUTE_TRANSFORMATION: (name: string) => getApiUrl(`transform/transformations/${name}/execute`),
    EXECUTE_STAGE: (stage: number) => getApiUrl(`transform/transformations/execute/stage/${stage}`),
    EXECUTE_PARALLEL: getApiUrl("transform/transformations/execute/parallel"),
    GENERATE_STAGE1: getApiUrl("transform/generate-stage1-from-discovery"),
    SQL_INJECT: getApiUrl("transform/transformations/sql"),
  },

  // Model Phase
  MODEL: {
    STATUS: getApiUrl("model/status"),
    CALENDAR: {
      GENERATE: getApiUrl("model/calendar/generate"),
    },
    ERD: {
      ANALYZE: getApiUrl("model/erd/analyze"),
      GET: getApiUrl("model/erd/metadata"),
      RELATIONSHIPS: getApiUrl("model/erd/relationships"),
      EDIT: getApiUrl("model/erd/edit"),
      DELETE: getApiUrl("model/erd/delete"),
    },
    HIERARCHIES: {
      ANALYZE: getApiUrl("model/hierarchies/analyze"),
      GET: getApiUrl("model/hierarchies"),
      LEVELS: getApiUrl("model/hierarchies/levels"),
      CREATE: getApiUrl("model/hierarchies/create"),
      EDIT: getApiUrl("model/hierarchies/edit"),
      DELETE: getApiUrl("model/hierarchies/delete"),
    },
    DEFINITIONS: {
      GET: getApiUrl("model/definitions"),
      UPDATE_DESCRIPTION: getApiUrl("model/definitions/description"),
      SEED: getApiUrl("model/definitions/seed"),
      GENERATE_DESCRIPTIONS: getApiUrl("model/definitions/generate-gold-descriptions"),
    },
    DIMENSIONAL_MODEL: {
      RECOMMEND: getApiUrl("model/dimensional-model/recommend"),
      GENERATE_STAGE3: getApiUrl("model/dimensional-model/generate-transformations"),
      GENERATE_STAGE4: getApiUrl("model/dimensional-model/generate-stage4"),
    },
    K_TABLE: {
      GENERATE: getApiUrl("model/k-table/generate-transformations"),
    },
  },

  // Access Phase
  ACCESS: {
    STATUS: getApiUrl("access/status"),
    TABLES: getApiUrl("access/tables"),
    TABLE_COLUMNS: (tableName: string) => getApiUrl(`access/table/${tableName}/columns`),
    QUERY: getApiUrl("access/query"),
  },

  // Pipelines (K-Talog & Wizard v4)
  PIPELINES: {
    // K-Talog endpoints (for manage pipelines page)
    LIST: getApiUrl("pipeline/pipelines"), // Changed from "pipelines" to "pipeline/pipelines"
    CREATE: getApiUrl("pipeline/pipelines"),
    BY_ID: (id: string) => getApiUrl(`pipeline/pipelines/${id}`),
    UPDATE: (id: string) => getApiUrl(`pipeline/pipelines/${id}`),
    DELETE: (id: string) => getApiUrl(`pipeline/pipelines/${id}`),
    EXPORT_SENNA: (id: string) => getApiUrl(`pipeline/pipelines/${id}/export/senna`),
    EXPORT_MONZA: (id: string) => getApiUrl(`pipeline/pipelines/${id}/export/monza`),
    // Wizard v4 endpoints
    INITIALIZE: getApiUrl("pipeline/pipelines/initialize"),
    EXECUTE: (id: string) => getApiUrl(`pipeline/pipelines/${id}/execute`),
    GET_PIPELINE: (id: string) => getApiUrl(`pipeline/pipelines/${id}`),
    UPDATE_PIPELINE: (id: string) => getApiUrl(`pipeline/pipelines/${id}`),
  },

  // Demo/Testing Utilities
  DEMO: {
    CLEANUP_ALL: getApiUrl("demo/cleanup-all"),
    DROP_MEDALLION_TABLES: getApiUrl("demo/drop-medallion-tables"),
    GENERATE_STAGE2: getApiUrl("demo/generate-stage2-transformations"),
  },
} as const;

/**
 * Helper function to build query parameters
 */
export function buildQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined) {
      searchParams.append(key, String(value));
    }
  }

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : "";
}

/**
 * Helper to get URL with query params
 */
export function getUrlWithParams(url: string, params: Record<string, unknown>): string {
  const queryString = buildQueryString(params);
  return `${url}${queryString}`;
}

/**
 * Export full API base URL for direct usage
 */
export const API_BASE_URL = `${env.KIMBALL_API_URL}${env.API_BASE_PATH}`;

/**
 * Export individual phase base URLs
 */
export const PHASE_URLS = {
  ACQUIRE: `${API_BASE_URL}/acquire`,
  DISCOVER: `${API_BASE_URL}/discover`,
  TRANSFORM: `${API_BASE_URL}/transform`,
  MODEL: `${API_BASE_URL}/model`,
  ACCESS: `${API_BASE_URL}/access`,
} as const;
