/**
 * KIMBALL Platform - AI Module
 *
 * Exports all AI-related functionality
 */

// Client (server-side only)
export * from "./claude-client";

// Prompts (can be used anywhere)
export * from "./prompts";

// Re-export main functions for convenience
export { callClaude, callClaudeStreaming } from "./claude-client";
export {
  KIMBALL_SYSTEM_PROMPT,
  buildPipelineNamePrompt,
  buildPipelineDescriptionPrompt,
  buildHierarchyDiscoveryPrompt,
  buildRelationshipDetectionPrompt,
  buildERDGenerationPrompt,
  buildCubeOptimizationPrompt,
} from "./prompts";
