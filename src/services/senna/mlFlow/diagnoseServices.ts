// services/senna/mlFlow/diagnoseServices.ts
import { patchMLFlow } from '.';

export interface DiagnosePatchData {
  computed: {
    diagnose: any;
  };
}

export type AnalysisTypeKey = 'churn-rate' | 'metric-distribution' | 'category-breakdown' | 'correlation-explorer' | 'segment-crosstab';

/**
 * Get the correct body structure for each analysis type
 */
const getAnalysisBody = (analysisType: AnalysisTypeKey, options?: { x_column?: string; y_column?: string }): DiagnosePatchData => {
  const xColumn = options?.x_column || "days_active_28d";
  const yColumn = options?.y_column || "total_secs_28d";

  switch (analysisType) {
    case 'churn-rate':
      return {
        computed: {
          diagnose: {}
        }
      };
    
    case 'metric-distribution':
      return {
        computed: {
          diagnose: {
            analysis_type: "distribution",
            analysis_config: {
              analysis_type: "univariate_numerical",
              column: xColumn,
              bins: 5
            }
          }
        }
      };
    
    case 'category-breakdown':
      return {
        computed: {
          diagnose: {
            analysis_type: "distribution",
            analysis_config: {
              analysis_type: "univariate_categorical",
              column: options?.x_column || "is_churn"
            }
          }
        }
      };
    
    case 'correlation-explorer':
      return {
        computed: {
          diagnose: {
            analysis_type: "distribution",
            analysis_config: {
              analysis_type: "bivariate_numerical",
              x_column: xColumn,
              y_column: yColumn,
              x_bins: 5,
              y_bins: 5,
              churn_column: "is_churn"
            }
          }
        }
      };
    
    case 'segment-crosstab':
      return {
        computed: {
          diagnose: {
            analysis_type: "distribution",
            analysis_config: {
              analysis_type: "bivariate_categorical",
              row_column: options?.x_column || "registered_via",
              col_column: options?.y_column || "is_churn",
              churn_column: "is_churn"
            }
          }
        }
      };
    
    default:
      throw new Error(`Unknown analysis type: ${analysisType}`);
  }
};

/**
 * Trigger analysis for a specific type
 */
export const triggerAnalysis = async (flowId: string, analysisType: AnalysisTypeKey, options?: { x_column?: string; y_column?: string }): Promise<void> => {
  const patchData = getAnalysisBody(analysisType, options);
  await patchMLFlow(flowId, patchData);
};
