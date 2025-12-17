"use client";
import { useState, useEffect, useCallback } from "react";
import { ChurnRateOverTime } from "./ChurnRateOverTime";
import { MetricDistribution } from "./MetricDistribution";
import { CorrelationExplorer } from "./CorrelationExplorer";
import { SegmentCrosstab } from "./SegmentCrosstab";
import { pollService } from "@/utilities/polling";
import {
    fetchCategoricalOverTime,
    fetchUnivariateNumerical,
    fetchUnivariateCategorical,
    fetchBivariateNumerical,
    fetchBivariateCategorical
} from "@/services/senna/mlFlow";
import { useMLFlowContext } from "@/contexts/mlFlow/store";

// Define all checkbox options
const ANALYSIS_OPTIONS = [
    {
        id: "churn-rate",
        label: "Churn Rate",
        enabled: true,
        component: "ChurnRateOverTime",
        serviceFn: fetchCategoricalOverTime
    },
    {
        id: "metric-distribution",
        label: "Metric Distribution",
        enabled: false,
        component: "MetricDistribution",
        serviceFn: fetchUnivariateNumerical
    },
    {
        id: "category-breakdown",
        label: "Category Breakdown",
        enabled: false,
        component: "CategoryBreakdown",
        serviceFn: fetchUnivariateCategorical
    },
    {
        id: "correlation-explorer",
        label: "Correlation Explorer",
        enabled: false,
        component: "CorrelationExplorer",
        serviceFn: fetchBivariateNumerical
    },
    {
        id: "segment-crosstab",
        label: "Segment Crosstab",
        enabled: false,
        component: "SegmentCrosstab",
        serviceFn: fetchBivariateCategorical
    }
] as const;

export const DiagnoseDataChurnDataset = () => {
    const { applyMockDelay } = useMLFlowContext();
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

    // Fetch data for enabled options on load
    useEffect(() => {
        const fetchEnabledOptionsData = async () => {
            const enabledOptionsList = ANALYSIS_OPTIONS.filter(option => option.enabled);
            
            // Set loading state for enabled options
            setAnalysisStatus(prev => {
                const updated = { ...prev };
                enabledOptionsList.forEach(option => {
                    updated[option.id] = {
                        ...updated[option.id],
                        loading: true,
                        status: 'loading'
                    };
                });
                return updated;
            });

            // Fetch data for all enabled options in parallel
            const fetchPromises = enabledOptionsList.map(async (option) => {
                try {
                    const response = await option.serviceFn();
                    
                    // Validate response - check if it's a valid data object
                    if (response && typeof response === 'object') {
                        // Check if it's an error response
                        if ('message' in response && (response as any).message === "Mock not found for this signature") {
                            return {
                                optionId: option.id,
                                success: false,
                                error: 'Mock not found'
                            };
                        }
                        
                        // Check if it's an error object
                        if ('error' in response) {
                            return {
                                optionId: option.id,
                                success: false,
                                error: 'Error in response'
                            };
                        }
                        
                        // Check if it has valid data structure (object with data properties or array)
                        const hasValidData = Array.isArray(response) || 
                            (typeof response === 'object' && 
                             ('periods' in response || 'counts' in response || 'categories' in response || 'rows' in response));
                        
                        if (hasValidData) {
                            return {
                                optionId: option.id,
                                success: true,
                                data: {
                                    result: response,
                                    status: 'completed'
                                }
                            };
                        }
                    }
                    
                    return {
                        optionId: option.id,
                        success: false,
                        error: 'Invalid response data'
                    };
                } catch (error) {
                    return {
                        optionId: option.id,
                        success: false,
                        error: error instanceof Error ? error.message : 'Unknown error'
                    };
                }
            });

            const results = await Promise.all(fetchPromises);

            // Update state with fetched data
            setAnalysisStatus(prev => {
                const updated = { ...prev };
                results.forEach(({ optionId, success, data, error }) => {
                    updated[optionId] = {
                        ...updated[optionId],
                        loading: false,
                        status: success ? 'completed' : 'failed',
                        error: success ? null : (error || null),
                        results: success ? data : null
                    };
                });
                return updated;
            });

            // Mark initial loading as complete
            await applyMockDelay();
            setLoading(false);
        };

        fetchEnabledOptionsData();
    }, []);

    // Unified function to trigger analysis with optional column parameter
    const triggerAnalysisForOption = useCallback(async (analysisType: string, options?: { x_column?: string; y_column?: string }) => {
        // Find the analysis option to get the service function
        const analysisOption = ANALYSIS_OPTIONS.find(option => option.id === analysisType);
        if (!analysisOption) {
            console.error(`Analysis option not found: ${analysisType}`);
            return;
        }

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
            // Use polling system to call the service
            // Since these are direct data fetches, the polling will succeed on first attempt
            // but we use the same polling infrastructure for consistency
            const pollingResult = await pollService<any, any>(
                () => analysisOption.serviceFn(),
                {
                    interval: 1000, // Poll every 1 second (though should succeed immediately)
                    maxAttempts: 10, // Max 10 seconds
                    
                    onProgress: (progress) => {
                        setAnalysisStatus(prev => ({
                            ...prev,
                            [analysisType]: {
                                ...prev[analysisType],
                                status: `${progress.status} (${progress.attempt}/${progress.maxAttempts})`
                            }
                        }));
                    },
                    
                    isSuccess: (response) => {
                        // Consider successful if we get valid data back (not mock error message)
                        if (!response || typeof response !== 'object') return false;
                        // Check if it's a mock error message - treat as failure to use static data
                        if (response.message === "Mock not found for this signature" || 
                            (response.message && response.data && Array.isArray(response.data))) {
                            return false; // Treat as failure to use static data
                        }
                        // Check if it's an error object
                        if (response.error) return false;
                        // Valid data - check if it has actual data (not just message/data structure)
                        const hasValidData = Array.isArray(response) || 
                            (Object.keys(response).length > 0 && 
                             !response.message && 
                             (response.periods || response.counts || response.categories || response.rows));
                        return hasValidData;
                    },
                    
                    isFailure: (response) => {
                        // Consider failure if we get an error object or mock error message
                        if (!response || typeof response !== 'object') return false;
                        // Check for mock error message
                        if (response.message === "Mock not found for this signature" || 
                            (response.message && response.data && Array.isArray(response.data))) {
                            return true;
                        }
                        return response.error !== undefined;
                    },
                    
                    extractResult: (response) => {
                        // Use response data directly from mocks
                        if (response && typeof response === 'object' && 
                            !response.message && 
                            !response.error &&
                            (response.periods || response.counts || response.categories || response.rows || Array.isArray(response))) {
                            return {
                                results: {
                                    result: response,
                                    status: 'completed'
                                },
                                additionalData: options ? { 
                                    x_column: options.x_column,
                                    y_column: options.y_column 
                                } : undefined
                            };
                        }
                        
                        // If response is invalid, return error state
                        return {
                            results: null,
                            additionalData: options ? { 
                                x_column: options.x_column,
                                y_column: options.y_column 
                            } : undefined
                        };
                    }
                }
            );

            // Update with results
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
    }, []);


    const toggleOption = async (optionId: string) => {
        const isEnabling = !enabledOptions[optionId];

        // Update UI state immediately
        setEnabledOptions(prev => ({
            ...prev,
            [optionId]: isEnabling
        }));

        // If enabling, trigger analysis
        if (isEnabling) {
            await triggerAnalysisForOption(optionId);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading dataset...</span>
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
                                        {status?.error && (
                                            <div className="text-xs text-red-600 mt-1">
                                                Error: {status.error}
                                            </div>
                                        )}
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

