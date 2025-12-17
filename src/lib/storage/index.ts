/**
 * KIMBALL Platform - Storage Module
 * 
 * Exports all storage-related functionality.
 * Use getStorageProvider() to get the configured storage instance.
 */

export * from "./types";
export * from "./localStorageProvider";
export * from "./clickhouseProvider";
export * from "./awsProvider";
export * from "./storageFactory";
export * from "./demoData";

// Re-export the main functions for convenience
export { getStorageProvider, resetStorageProvider } from "./storageFactory";
export { generateDemoPipelines, loadDemoPipelines } from "./demoData";

