"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { v4 as uuidv4 } from "uuid";
import AnalysisTypeCard from "@/components/composed/AnalysisTypeCard";
import { fetchAnalysisTypes } from "@/services/senna/mlFlow";
import { AnalisysTypeDescription } from "@/types/MLFlow";
import { useMLFlowContext } from "@/contexts/mlFlow/store";
import { createMLFlow } from "@/services/senna/mlFlow/mlFlowServices";

const ClassificationIcon = "/icons/classification-analysis.svg";
const RegressionIcon = "/icons/regression-analysis.svg";
const SegmentationIcon = "/icons/segmentation-analysis.svg";
const TimeSeriesIcon = "/icons/time-series-analysis.svg";
const ChurnIcon = "/icons/churn-analysis.svg";

const iconMap: { [key: string]: React.ReactNode } = {
    classification: <Image width={64} height={64} src={ClassificationIcon} alt="Classification" />,
    regression: <Image width={64} height={64} src={RegressionIcon} alt="Regression" />,
    segmentation: <Image width={64} height={64} src={SegmentationIcon} alt="Segmentation" />,
    time_series: <Image width={64} height={64} src={TimeSeriesIcon} alt="Time Series" />,
    churn: <Image width={64} height={64} src={ChurnIcon} alt="Churn" />,
};

export default function SelectAnalysisType() {
    const { updateMLFlow, setLoading, nextButtonHandler, state, setTemporaryNextCallback, applyMockDelay } = useMLFlowContext();
    const [analysisTypes, setAnalysisTypes] = useState<AnalisysTypeDescription[]>([]);
    const [loading, setLoadingLocal] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedType, setSelectedType] = useState<string | null>(state.mlFlow.analysis_type || null);

    useEffect(() => {
        let isMounted = true;

        const loadAnalysisTypes = async () => {
            try {
                setLoadingLocal(true);
                setError(null);
                const types = await fetchAnalysisTypes();

                if (isMounted) {
                    setAnalysisTypes(types);
                }
            } catch (err) {
                if (isMounted) {
                    const errorMessage = err instanceof Error ? err.message : 'Failed to load analysis types';
                    setError(errorMessage);
                    console.error('Error fetching analysis types:', err);
                }
            } finally {
                if (isMounted) {
                    await applyMockDelay();
                    setLoadingLocal(false);
                }
            }
        };

        loadAnalysisTypes();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleClickAnalysisType = (type: string) => {
        setSelectedType(type);
        const flowId = uuidv4();
        updateMLFlow({
            id: flowId,
            analysis_type: type
        });

        // Set up callback for Next button when churn is selected
        if (type === "churn") {
            setTemporaryNextCallback(async () => {
                setLoading(true);
                try {
                    const staticFlowData = {
                        id: '100e8400-e29b-41d4-a716-446655440000',
                        dataset_source: {
                            type: "s3",
                            dataset_id: "200e8400-e29b-41d4-a716-446655440001",
                            bucket: "kainam-senna-data",
                            path: "datasets/customer_churn.parquet"
                        },
                        analysis_type: "churn",
                        analysis_sub_type: "churn_time_horizon",
                        name: "Churn Flow",
                        description: "API Testing"
                    };

                    const response = await createMLFlow(staticFlowData);
                    
                    // Update state with response
                    updateMLFlow(response);
                    
                    setLoading(false);
                    
                    // Automatically move to next step after successful API call
                    nextButtonHandler();
                } catch (error) {
                    console.error("Error creating MLFlow:", error);
                    setLoading(false);
                }
            });
        }
    };

    // const retryFetch = () => {
    //     setError(null);
    //     setLoading(true);

    //     fetchAnalysisTypes()
    //         .then(types => {
    //             setAnalysisTypes(types);
    //             setLoading(false);
    //         })
    //         .catch(err => {
    //             const errorMessage = err instanceof Error ? err.message : 'Failed to load analysis types';
    //             setError(errorMessage);
    //             setLoading(false);
    //             console.error('Error fetching analysis types:', err);
    //         });
    // };

    if (loading && !error) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading analysis types...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
                    <h3 className="text-lg font-semibold text-red-800 mb-2">
                        Error Loading Analysis Types
                    </h3>
                    <p className="text-red-600 mb-4">{error}</p>
                    {/* <button
                        onClick={retryFetch}
                        className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
                    >
                        Try Again
                    </button> */}
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4">
            {analysisTypes?.map((type) => (
                <AnalysisTypeCard
                    id={type.name}
                    key={type.name}
                    title={type.name}
                    description={type.description}
                    icon={iconMap[type.type] || "/icons/default-analysis.svg"}
                    isActive={type.is_active}
                    selected={selectedType === type.type}
                    onClick={() => handleClickAnalysisType(type.type)}
                />
            ))}
        </div>
    );
}