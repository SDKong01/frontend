"use client";
import { useState, useEffect, useCallback } from "react";
import { getMLFlowById, patchMLFlow } from "@/services/senna/mlFlow";
import { useMLFlowContext } from "@/contexts/mlFlow/store";
import { ChurnRateOverTime } from "./ChurnRateOverTime";
import { MetricDistribution } from "./MetricDistribution";
import { CorrelationExplorer } from "./CorrelationExplorer";
import { SegmentCrosstab } from "./SegmentCrosstab";
import { pollService } from "@/utilities/polling";
import { triggerAnalysis, AnalysisTypeKey } from "@/services/senna/mlFlow/diagnoseServices";
import { MLFlow } from "@/types/MLFlow";

// Define all checkbox options
const ANALYSIS_OPTIONS = [
    {
        id: "churn-rate",
        label: "Churn Rate",
        enabled: true,
        component: "ChurnRateOverTime",
        diagnoseKey: "time_based",
        additionalPaths: [] // No additional paths needed
    },
    {
        id: "metric-distribution",
        label: "Metric Distribution",
        enabled: false,
        component: "MetricDistribution",
        diagnoseKey: "distribution",
        additionalPaths: ["computed.select_dataset"] // Include select_dataset
    },
    {
        id: "category-breakdown",
        label: "Category Breakdown",
        enabled: false,
        component: "CategoryBreakdown",
        diagnoseKey: "distribution",
        additionalPaths: ["computed.select_dataset"] // Include select_dataset
    },
    {
        id: "correlation-explorer",
        label: "Correlation Explorer",
        enabled: false,
        component: "CorrelationExplorer",
        diagnoseKey: "distribution",
        additionalPaths: ["computed.select_dataset"] // Include select_dataset
    },
    {
        id: "segment-crosstab",
        label: "Segment Crosstab",
        enabled: false,
        component: "SegmentCrosstab",
        diagnoseKey: "distribution",
        additionalPaths: ["computed.select_dataset"] // Include select_dataset
    }
] as const;

export const DiagnoseDataChurn = () => {
    const { state, updateMLFlow } = useMLFlowContext();
    const [loading, setLoading] = useState(true);
    const [enabledOptions, setEnabledOptions] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {};
        ANALYSIS_OPTIONS.forEach(option => {
            initial[option.id] = option.enabled;
        });
        return initial;
    });

    // Polling state management
    const [analysisStatus, setAnalysisStatus] = useState<Record<string, {
        loading: boolean;
        status: string;
        error: string | null;
        results: any;
        additionalData?: Record<string, any>;
    }>>(() => {
        const initial: Record<string, any> = {};
        ANALYSIS_OPTIONS.forEach(option => {
            initial[option.id] = {
                loading: false,
                status: 'idle',
                error: null,
                results: null,
                additionalData: undefined
            };
        });
        return initial;
    });
    useEffect(() => {
        const loadDiagnoseData = async () => {
            try {
                // Call PATCH API for diagnose step
                const patchData = {
                    computed: {
                        diagnose: {}
                    }
                };

                await patchMLFlow(state.mlFlow.id, patchData);

                // Fetch updated flow data
                const flowData = await getMLFlowById(state.mlFlow.id);
                updateMLFlow(flowData);

                // Extract diagnose data from response (for future use if needed)
                // const diagnose = (flowData.computed as any)?.diagnose;

                setLoading(false);
            } catch (error) {
                console.error('Error loading diagnose data:', error);
                setLoading(false);
            }
        };

        loadDiagnoseData();
    }, [state.mlFlow.id]);

    // Unified function to trigger analysis with optional column parameter
    const triggerAnalysisForOption = useCallback(async (analysisType: AnalysisTypeKey, options?: { x_column?: string; y_column?: string }) => {
        // Find the analysis option to get the diagnose key and additional paths
        const analysisOption = ANALYSIS_OPTIONS.find(option => option.id === analysisType);
        const diagnoseKey = analysisOption?.diagnoseKey;
        const additionalPaths = analysisOption?.additionalPaths || [];
        // Set loading state
        setAnalysisStatus(prev => ({
            ...prev,
            [analysisType]: {
                ...prev[analysisType],
                loading: true,
                status: 'starting',
                error: null
            }
        }));

        try {
            // 1. Trigger the analysis job (PATCH request) - with optional column or x/y columns
            await triggerAnalysis(state.mlFlow.id, analysisType, options);

            // 2. Poll for results using the new pollService with getMLFlowById
            const pollingResult = await pollService<MLFlow, any>(
                () => getMLFlowById(state.mlFlow.id),
                {
                    interval: 5000,
                    maxAttempts: 60,
                    
                    onProgress: (progress) => {
                        setAnalysisStatus(prev => ({
                            ...prev,
                            [analysisType]: {
                                ...prev[analysisType],
                                status: `${progress.status} (${progress.attempt}/${progress.maxAttempts})`
                            }
                        }));
                    },
                    
                    isSuccess: (flowData) => {
                        const diagnose = (flowData.computed as any)?.diagnose;
                        if (!diagnose || !diagnoseKey) return false;
                        const specificAnalysis = diagnose[diagnoseKey];
                        return specificAnalysis?.status === 'completed';
                    },
                    
                    isFailure: (flowData) => {
                        const diagnose = (flowData.computed as any)?.diagnose;
                        if (!diagnose || !diagnoseKey) return false;
                        const specificAnalysis = diagnose[diagnoseKey];
                        return specificAnalysis?.status === 'failed';
                    },
                    
                    extractResult: (flowData) => {
                        const diagnose = (flowData.computed as any)?.diagnose;
                        const specificAnalysis = diagnoseKey ? diagnose?.[diagnoseKey] : null;
                        
                        // Extract additional data if paths are specified
                        const additionalData: Record<string, any> = {};
                        if (additionalPaths.length > 0) {
                            additionalPaths.forEach(path => {
                                // Navigate the path (e.g., 'data.computed.select_dataset')
                                const value = getNestedValue(flowData as any, path);
                                if (value !== null && value !== undefined) {
                                    const key = path.split('.').pop() || path;
                                    additionalData[key] = value;
                                }
                            });
                        }
                        
                        return {
                            results: specificAnalysis,
                            parameters: (flowData as any).parameters,
                            additionalData: Object.keys(additionalData).length > 0 ? additionalData : undefined
                        };
                    }
                }
            );

            // 3. Update with results
            setAnalysisStatus(prev => ({
                ...prev,
                [analysisType]: {
                    ...prev[analysisType],
                    loading: false,
                    status: 'completed',
                    results: pollingResult.result.results,
                    additionalData: pollingResult.result.additionalData
                }
            }));

            // 4. Refresh flow data in context
            const flowData = await getMLFlowById(state.mlFlow.id);
            updateMLFlow(flowData);

        } catch (error) {
            console.error(`Analysis error for ${analysisType}${options ? ` with options ${JSON.stringify(options)}` : ''}:`, error);
            setAnalysisStatus(prev => ({
                ...prev,
                [analysisType]: {
                    ...prev[analysisType],
                    loading: false,
                    status: 'failed',
                    error: error instanceof Error ? error.message : 'Unknown error'
                }
            }));
        }
    }, [state.mlFlow.id, updateMLFlow]);

    // Auto-trigger analysis for enabled options on load
    const [hasTriggeredInitial, setHasTriggeredInitial] = useState(false);

    useEffect(() => {
        const triggerEnabledAnalyses = async () => {
            if (hasTriggeredInitial) return; // Prevent duplicate triggers

            setHasTriggeredInitial(true);

            for (const option of ANALYSIS_OPTIONS) {
                if (option.enabled && enabledOptions[option.id]) {
                    await triggerAnalysisForOption(option.id as AnalysisTypeKey);
                }
            }
        };

        if (!loading) {
            triggerEnabledAnalyses();
        }
    }, [loading, hasTriggeredInitial, triggerAnalysisForOption, enabledOptions]);

    const toggleOption = async (optionId: string) => {
        const isEnabling = !enabledOptions[optionId];

        // Update UI state immediately
        setEnabledOptions(prev => ({
            ...prev,
            [optionId]: isEnabling
        }));

        // If enabling, trigger analysis
        if (isEnabling) {
            await triggerAnalysisForOption(optionId as AnalysisTypeKey);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <span className="ml-3 text-gray-600">Loading diagnose data...</span>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* Analysis Options Toggles */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Analyze churn patterns and customer behavior</h4>
                <div className="flex flex-wrap gap-4">
                    {ANALYSIS_OPTIONS.map((option) => {
                        const status = analysisStatus[option.id];
                        const isEnabled = enabledOptions[option.id];
                        const isLoading = status?.loading;

                        return (
                            <div key={option.id} className="flex items-center">
                                <label className="flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isEnabled}
                                        onChange={() => toggleOption(option.id)}
                                        disabled={isLoading}
                                        className="sr-only"
                                    />
                                    <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isEnabled ? 'bg-green-500' : 'bg-gray-300'
                                        } ${isLoading ? 'opacity-50' : ''}`}>
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-1'
                                            }`} />
                                    </div>
                                    <div className="ml-3">
                                        <span className={`text-sm font-medium ${isEnabled ? 'text-green-700' : 'text-gray-500'
                                            }`}>
                                            {option.label}
                                        </span>
                                        {/* {isLoading && (
                                            <div className="flex items-center mt-1">
                                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600 mr-2"></div>
                                                <span className="text-xs text-blue-600">{status?.status}</span>
                                            </div>
                                        )} */}
                                        {status?.error && (
                                            <div className="text-xs text-red-600 mt-1">
                                                Error: {status.error}
                                            </div>
                                        )}
                                        {/* {status?.status === 'completed' && (
                                            <div className="text-xs text-green-600 mt-1">
                                                ✓ Completed
                                            </div>
                                        )} */}
                                    </div>
                                </label>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Render enabled components */}
            {enabledOptions["churn-rate"] && (
                <ChurnRateOverTime
                    data={analysisStatus["churn-rate"]?.results}
                    loading={analysisStatus["churn-rate"]?.loading || false}
                    toggleOption={toggleOption}
                />
            )}
            {enabledOptions["metric-distribution"] && (
                <MetricDistribution
                    data={analysisStatus["metric-distribution"]?.results}
                    additionalData={analysisStatus["metric-distribution"]?.additionalData}
                    onColumnChange={(column: string) => triggerAnalysisForOption('metric-distribution', { x_column: column })}
                    isLoading={analysisStatus["metric-distribution"]?.loading || false}
                    toggleOption={toggleOption}
                />
            )}
            {enabledOptions["category-breakdown"] && (
                <MetricDistribution
                    data={analysisStatus["category-breakdown"]?.results}
                    additionalData={analysisStatus["category-breakdown"]?.additionalData}
                    onColumnChange={(column: string) => triggerAnalysisForOption('category-breakdown', { x_column: column })}
                    isLoading={analysisStatus["category-breakdown"]?.loading || false}
                    isCategorical={true}
                    toggleOption={toggleOption}
                />
            )}
            {enabledOptions["correlation-explorer"] && (
                <CorrelationExplorer
                    data={analysisStatus["correlation-explorer"]?.results}
                    loading={analysisStatus["correlation-explorer"]?.loading || false}
                    additionalData={analysisStatus["correlation-explorer"]?.additionalData}
                    onColumnsChange={(xColumn: string, yColumn: string) => triggerAnalysisForOption('correlation-explorer', { x_column: xColumn, y_column: yColumn })}
                    toggleOption={toggleOption}
                />
            )}
            {enabledOptions["segment-crosstab"] && (
                <SegmentCrosstab 
                data={analysisStatus["segment-crosstab"]?.results} 
                loading={analysisStatus["segment-crosstab"]?.loading || false}
                additionalData={analysisStatus["segment-crosstab"]?.additionalData}
                onColumnsChange={(xColumn: string, yColumn: string) => triggerAnalysisForOption('segment-crosstab', { x_column: xColumn, y_column: yColumn })}
                toggleOption={toggleOption}
                />
            )}
        </div>
    );
};

/**
 * Helper function to get nested values from an object using dot notation
 */
const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((current, key) => {
        return current && current[key] !== undefined ? current[key] : null;
    }, obj);
};
