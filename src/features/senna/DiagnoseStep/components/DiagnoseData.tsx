"use client";
import { useState, useEffect } from "react";
import { getMLFlowById, patchMLFlow } from "@/services/senna/mlFlow";
import { useMLFlowContext } from "@/contexts/mlFlow/store";

export const DiagnoseData = () => {
    const { state, updateMLFlow } = useMLFlowContext();
    const [loading, setLoading] = useState(true);
    const [diagnoseData, setDiagnoseData] = useState<any>(null);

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
                
                // Extract diagnose data from response
                const diagnose = (flowData.computed as any)?.diagnose;
                setDiagnoseData(diagnose);
                
                setLoading(false);
            } catch (error) {
                console.error('Error loading diagnose data:', error);
                setLoading(false);
            }
        };

        loadDiagnoseData();
    }, [state.mlFlow.id]);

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
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Diagnose Data</h3>
                <p className="text-gray-600 mb-4">
                    This step analyzes your data to identify patterns, outliers, and potential issues.
                </p>
                
                {diagnoseData && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <h4 className="text-green-800 font-semibold mb-2">Diagnose Analysis Complete</h4>
                        <p className="text-green-700 text-sm">
                            Data analysis has been completed successfully. You can now proceed to adjust breakpoints, outliers, and other data characteristics.
                        </p>
                    </div>
                )}
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Available Analysis Types</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border border-gray-200 rounded-lg p-4">
                        <h5 className="font-semibold text-gray-800 mb-2">Time Based Analysis</h5>
                        <p className="text-gray-600 text-sm">Default analysis based on time patterns</p>
                    </div>
                    <div className="border border-gray-200 rounded-lg p-4">
                        <h5 className="font-semibold text-gray-800 mb-2">Distribution Analysis</h5>
                        <p className="text-gray-600 text-sm">Univariate and bivariate distribution analysis</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
