/**
 * KIMBALL Platform - AI Validation Agent
 *
 * Claude AI agent that validates and optimizes data at each step transition.
 * Ensures enterprise-grade quality throughout the pipeline.
 */

export interface ValidationResult {
  isValid: boolean;
  score: number; // 0-100
  issues: Array<{
    severity: "critical" | "warning" | "info";
    message: string;
    fix?: string;
  }>;
  optimizations: Array<{
    field: string;
    original: any;
    suggested: any;
    reason: string;
  }>;
  nextStepReady: boolean;
}

/**
 * AI Validation Agent - Validates step outputs before proceeding
 */
export class AIValidationAgent {
  /**
   * Validate Acquire → Discover transition
   */
  static async validateAcquireStep(data: { selectedTable: string; columns: any[]; rowCount: number }): Promise<ValidationResult> {
    const issues: ValidationResult['issues'] = [];
    const optimizations: ValidationResult['optimizations'] = [];
    let score = 100;

    // Validate table selection
    if (!data.selectedTable) {
      issues.push({
        severity: "critical",
        message: "No table selected",
        fix: "Select a table to proceed",
      });
      score -= 50;
    }

    // Validate column count
    if (data.columns.length === 0) {
      issues.push({
        severity: "critical",
        message: "No columns detected",
        fix: "Verify table has columns",
      });
      score -= 30;
    } else if (data.columns.length < 3) {
      issues.push({
        severity: "warning",
        message: `Only ${data.columns.length} columns - consider richer datasets`,
      });
      score -= 10;
    }

    // Validate data volume
    if (data.rowCount === 0) {
      issues.push({
        severity: "warning",
        message: "Empty table - no sample data",
      });
      score -= 15;
    } else if (data.rowCount < 100) {
      issues.push({
        severity: "info",
        message: `Limited sample: ${data.rowCount} rows`,
      });
    }

    return {
      isValid: score >= 50,
      score: Math.max(0, score),
      issues,
      optimizations,
      nextStepReady: score >= 70,
    };
  }

  /**
   * Validate Discover → Transform transition
   */
  static async validateDiscoverStep(data: { columns: any[]; measureCount: number; dimensionCount: number }): Promise<ValidationResult> {
    const issues: ValidationResult['issues'] = [];
    const optimizations: ValidationResult['optimizations'] = [];
    let score = 100;

    // Validate measures
    if (data.measureCount === 0) {
      issues.push({
        severity: "warning",
        message: "No measures identified - analytics will be limited",
        fix: "Mark numeric columns as measures",
      });
      score -= 20;
    }

    // Validate dimensions
    if (data.dimensionCount === 0) {
      issues.push({
        severity: "critical",
        message: "No dimensions - cannot create analytical model",
        fix: "Ensure descriptive columns exist",
      });
      score -= 40;
    }

    // Check balance
    if (data.measureCount > 0 && data.dimensionCount > 0) {
      const ratio = data.measureCount / data.dimensionCount;
      if (ratio > 2) {
        issues.push({
          severity: "info",
          message: "Measure-heavy table - consider if all are needed",
        });
      } else if (ratio < 0.1) {
        issues.push({
          severity: "info",
          message: "Dimension-heavy table - might be a dimension table",
        });
      }
    }

    return {
      isValid: score >= 50,
      score: Math.max(0, score),
      issues,
      optimizations,
      nextStepReady: score >= 60,
    };
  }

  /**
   * Validate Transform → Model transition
   */
  static async validateTransformStep(data: { transformations: any[]; transformedData: any[] }): Promise<ValidationResult> {
    const issues: ValidationResult['issues'] = [];
    const optimizations: ValidationResult['optimizations'] = [];
    let score = 100;

    if (data.transformations.length === 0) {
      issues.push({
        severity: "info",
        message: "No transformations applied - using raw data",
      });
      score -= 10;
    }

    if (data.transformedData.length === 0) {
      issues.push({
        severity: "warning",
        message: "No transformed data - verify transformations executed",
      });
      score -= 20;
    }

    return {
      isValid: score >= 50,
      score,
      issues,
      optimizations,
      nextStepReady: true, // Optional step
    };
  }

  /**
   * Validate Model → Access transition
   */
  static async validateModelStep(data: { erdTables: any[]; hierarchies: any[]; relationships: any[] }): Promise<ValidationResult> {
    const issues: ValidationResult['issues'] = [];
    const optimizations: ValidationResult['optimizations'] = [];
    let score = 100;

    // Validate ERD
    if (data.erdTables.length === 0) {
      issues.push({
        severity: "warning",
        message: "No ERD tables defined",
        fix: "Generate ERD using AI",
      });
      score -= 25;
    }

    // Validate hierarchies
    if (data.hierarchies.length === 0) {
      issues.push({
        severity: "warning",
        message: "No hierarchies defined - OLAP drill-down limited",
        fix: "Auto-discover hierarchies using AI",
      });
      score -= 20;
    }

    // Validate relationships
    if (data.relationships.length === 0 && data.erdTables.length > 1) {
      issues.push({
        severity: "warning",
        message: "No relationships between tables",
        fix: "Auto-detect relationships using AI",
      });
      score -= 15;
    }

    // Check for fact table
    const hasFact = data.erdTables.some((t: any) => t.type === "fact" || t.name.includes("_fact"));
    if (!hasFact) {
      issues.push({
        severity: "info",
        message: "No fact table detected - consider dimensional model",
      });
    }

    return {
      isValid: score >= 40,
      score,
      issues,
      optimizations,
      nextStepReady: score >= 50,
    };
  }

  /**
   * Validate Access → Deploy transition
   */
  static async validateAccessStep(data: { queryHistory: string[] }): Promise<ValidationResult> {
    const issues: ValidationResult['issues'] = [];
    const optimizations: ValidationResult['optimizations'] = [];
    let score = 100;

    if (data.queryHistory.length === 0) {
      issues.push({
        severity: "info",
        message: "No queries tested - recommended to validate schema",
      });
      score -= 10;
    }

    return {
      isValid: true,
      score,
      issues,
      optimizations,
      nextStepReady: true, // Always ready
    };
  }

  /**
   * Validate final cube configuration for deployment
   */
  static async validateCubeConfiguration(cube: { dimensions: number; measures: number; hierarchies: number; calculatedMembers: number; namedSets: number }): Promise<ValidationResult> {
    const issues: ValidationResult['issues'] = [];
    const optimizations: ValidationResult['optimizations'] = [];
    let score = 100;

    // Enterprise standards
    if (cube.dimensions === 0) {
      issues.push({
        severity: "critical",
        message: "No dimensions - cube not functional",
        fix: "Add at least one dimension",
      });
      score -= 50;
    }

    if (cube.measures === 0) {
      issues.push({
        severity: "critical",
        message: "No measures - cube not functional",
        fix: "Add at least one measure",
      });
      score -= 50;
    }

    if (cube.hierarchies === 0) {
      issues.push({
        severity: "warning",
        message: "No hierarchies - limited drill-down",
        fix: "Add hierarchies for OLAP analysis",
      });
      score -= 15;
    }

    if (cube.calculatedMembers === 0) {
      issues.push({
        severity: "info",
        message: "No calculated members - consider adding KPIs",
      });
      score -= 5;
    }

    if (cube.namedSets === 0) {
      issues.push({
        severity: "info",
        message: "No named sets - consider common query patterns",
      });
      score -= 5;
    }

    // Optimization recommendations
    if (cube.dimensions > 15) {
      optimizations.push({
        field: "dimensions",
        original: cube.dimensions,
        suggested: 15,
        reason: "Too many dimensions impact performance - consider splitting into multiple cubes",
      });
    }

    return {
      isValid: score >= 50,
      score: Math.max(0, score),
      issues,
      optimizations,
      nextStepReady: score >= 70,
    };
  }
}
