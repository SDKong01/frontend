/**
 * Kainam KIMBALL Platform - Environment Configuration
 *
 * This module provides type-safe access to environment variables
 * with validation and defaults.
 *
 * Usage:
 *   import { env } from '@/lib/env';
 *   const apiUrl = env.API_URL;
 */

/**
 * Validate required environment variable
 */
function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

/**
 * Get optional environment variable with default
 */
function getEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

/**
 * Get boolean environment variable
 */
function getBoolEnv(key: string, defaultValue: boolean): boolean {
  const value = process.env[key];
  if (!value) return defaultValue;
  return value.toLowerCase() === "true";
}

/**
 * Get number environment variable
 */
function getNumberEnv(key: string, defaultValue: number): number {
  const value = process.env[key];
  if (!value) return defaultValue;
  const num = parseInt(value, 10);
  if (isNaN(num)) {
    console.warn(`Invalid number for ${key}: ${value}, using default: ${defaultValue}`);
    return defaultValue;
  }
  return num;
}

/**
 * Environment configuration object
 *
 * All NEXT_PUBLIC_* variables are available on client-side
 * Other variables are server-side only
 */
export const env = {
  // Environment
  NODE_ENV: getEnv("NODE_ENV", "development"),
  IS_PRODUCTION: process.env.NODE_ENV === "production",
  IS_DEVELOPMENT: process.env.NODE_ENV === "development",

  // API Configuration (Client-side accessible)
  // In production, use empty string to use Netlify Functions proxy (relative URLs)
  // In development, use localhost or production server
  KIMBALL_API_URL: process.env.NEXT_PUBLIC_KIMBALL_API_URL || "http://localhost:8000",
  API_BASE_PATH: process.env.NEXT_PUBLIC_API_BASE_PATH || "/api/v1",
  API_TIMEOUT: getNumberEnv("NEXT_PUBLIC_API_TIMEOUT", 300000), // 5 minutes for data loading (PostgreSQL queries can be slow)
  API_KEY: process.env.NEXT_PUBLIC_API_KEY || "", // NO DEFAULT - MUST BE IN ENV!

  // Backend documentation URL (for external links only)
  BACKEND_DOCS_URL: process.env.NEXT_PUBLIC_BACKEND_DOCS_URL || "http://3.135.214.254:8000/docs",

  // App Configuration (Client-side accessible)
  APP_NAME: getEnv("NEXT_PUBLIC_APP_NAME", "KIMBALL Platform"),
  APP_VERSION: getEnv("NEXT_PUBLIC_APP_VERSION", "2.0.0"),
  COMPANY_NAME: getEnv("NEXT_PUBLIC_COMPANY_NAME", "Kainam"),
  COMPANY_URL: getEnv("NEXT_PUBLIC_COMPANY_URL", "https://kainam.ai"),

  // Feature Flags (Client-side accessible)
  ENABLE_ANALYTICS: getBoolEnv("NEXT_PUBLIC_ENABLE_ANALYTICS", false),
  ENABLE_DEBUG: getBoolEnv("NEXT_PUBLIC_ENABLE_DEBUG", true),
  ENABLE_DARK_MODE: getBoolEnv("NEXT_PUBLIC_ENABLE_DARK_MODE", true),

  // UI Configuration (Client-side accessible)
  DEFAULT_THEME: getEnv("NEXT_PUBLIC_DEFAULT_THEME", "light"),
  DEFAULT_PAGE_SIZE: getNumberEnv("NEXT_PUBLIC_DEFAULT_PAGE_SIZE", 50),
  MAX_PAGE_SIZE: getNumberEnv("NEXT_PUBLIC_MAX_PAGE_SIZE", 1000),
  GRID_ROW_HEIGHT: getNumberEnv("NEXT_PUBLIC_GRID_ROW_HEIGHT", 35),
  ENABLE_PLOTLY_MODEBAR: getBoolEnv("NEXT_PUBLIC_ENABLE_PLOTLY_MODEBAR", true),

  // Server-side Only Variables
  API_SERVER_URL: getEnv("API_SERVER_URL", "http://localhost:8000"),
  API_SERVER_SECRET: getEnv("API_SERVER_SECRET", ""),
  SESSION_SECRET: getEnv("SESSION_SECRET", ""),
} as const;

/**
 * Get full API URL for a given endpoint
 *
 * @param endpoint - API endpoint (e.g., 'acquire/datasources' or '/acquire/datasources')
 * @returns Full API URL
 *
 * @example
 * const url = getApiUrl('acquire/datasources');
 * // With API_URL='http://3.135.214.254:8000': 'http://3.135.214.254:8000/api/v1/acquire/datasources'
 * // With API_URL='': '/api/v1/acquire/datasources' (for Netlify proxy)
 */
export function getApiUrl(endpoint: string): string {
  // Remove leading slash if present
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint.slice(1) : endpoint;

  // Ensure base path has leading slash
  const basePath = env.API_BASE_PATH.startsWith("/") ? env.API_BASE_PATH : `/${env.API_BASE_PATH}`;

  // If API_URL is empty (Netlify proxy), return relative URL
  if (!env.KIMBALL_API_URL || env.KIMBALL_API_URL === "") {
    return `${basePath}/${cleanEndpoint}`;
  }

  // Otherwise return full absolute URL
  return `${env.KIMBALL_API_URL}${basePath}/${cleanEndpoint}`;
}

/**
 * Validate all required environment variables on app startup
 *
 * @throws Error if required variables are missing
 */
export function validateEnv(): void {
  const errors: string[] = [];

  // In development, KIMBALL_API_URL should point to backend
  if (env.IS_DEVELOPMENT && (!env.KIMBALL_API_URL || env.KIMBALL_API_URL === "")) {
    console.warn("⚠️  NEXT_PUBLIC_KIMBALL_API_URL not set, using default: http://3.135.214.254:8000");
  }

  // In production, check server-side secrets
  if (env.IS_PRODUCTION) {
    if (!env.SESSION_SECRET) {
      errors.push("SESSION_SECRET is required in production");
    }
    if (!env.API_SERVER_SECRET) {
      errors.push("API_SERVER_SECRET is required in production");
    }
  }

  if (errors.length > 0) {
    throw new Error(`Environment validation failed:\n${errors.map(e => `  - ${e}`).join("\n")}`);
  }


}

/**
 * Export environment info for debugging (safe - no secrets)
 */
export function getEnvInfo(): Record<string, any> {
  return {
    NODE_ENV: env.NODE_ENV,
    IS_PRODUCTION: env.IS_PRODUCTION,
    IS_DEVELOPMENT: env.IS_DEVELOPMENT,
    KIMBALL_API_URL: env.KIMBALL_API_URL,
    API_BASE_PATH: env.API_BASE_PATH,
    APP_NAME: env.APP_NAME,
    APP_VERSION: env.APP_VERSION,
    COMPANY_NAME: env.COMPANY_NAME,
    ENABLE_DEBUG: env.ENABLE_DEBUG,
  };
}
