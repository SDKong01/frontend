"use client";
import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useMLFlowContext } from "@/contexts/mlFlow/store";

// Dynamically import MLFlowRenderer with SSR disabled to prevent Plotly errors
const MLFlowRenderer = dynamic(
    () => import("@/features/senna/MLFlowRenderer"),
    { 
        ssr: false,
        loading: () => (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600">Loading ML Flow...</p>
                </div>
            </div>
        )
    }
);


export default function NewPage() {
    const { updateSteps, state } = useMLFlowContext();

    useEffect(() => {
        const isChurnAnalysis = state.mlFlow.analysis_type === "churn";
        const churnSteps = [
            {
                name: "Analysis Type",
                componentKey: "analysis-type",
                status: "current" as const,
                step: 0,
                icon: <span className="text-gray-400">1</span>,
                description: "This step defines the goal of your analysis. Are you trying to predict future trends, group similar customers, or understand relationships between variables?",
                substeps: [
                    {
                        name: "Select Analysis Type",
                        componentKey: "analysis-type",
                        step: 0,
                    }
                ]
            },
            {
                name: "Dataset",
                componentKey: "dataset-selection-churn",
                status: "pending" as const,
                step: 1,
                icon: <span className="text-gray-400">2</span>,
                substeps: [
                    {
                        name: "Select Dataset",
                        componentKey: "dataset-selection-churn",
                        step: 0,
                    }
                ]
            },
            {
                name: "Diagnose Data",
                componentKey: "diagnose-data",
                status: "pending" as const,
                step: 2,
                icon: <span className="text-gray-400">3</span>,
                substeps: [
                    {
                        name: "Data Analysis",
                        componentKey: "diagnose-data-churn",
                        step: 0
                    },
                    {
                        name: "Imbalance Detection",
                        componentKey: "diagnose-data-imbalance",
                        step: 1
                    }
                ]
            },
            // {
            //     name: "Feature Engineering",
            //     componentKey: "feature-engineering",
            //     status: "pending" as const,
            //     step: 3,
            //     icon: <span className="text-gray-400">4</span>,
            //     substeps: [
            //         {
            //             name: "Feature Engineering",
            //             componentKey: "feature-engineering",
            //             step: 0
            //         }
            //     ]
            // },
            {
                name: "Model Evaluation",
                componentKey: "model-evaluation",
                status: "pending" as const,
                step: 3,
                icon: <span className="text-gray-400">4</span>,
                substeps: [
                    {
                        name: "Train & Evaluate Model",
                        componentKey: "train-and-evaluate-model",
                        step: 0
                    },
                    {
                        name: "Model Visualization",
                        componentKey: "model-visualization",
                        step: 1
                    },
                    {
                        name: "Model Selection",
                        componentKey: "model-selection",
                        step: 2
                    }
                ]
            },
            {
                name: "Predict",
                componentKey: "predict",
                status: "pending" as const,
                step: 3,
                icon: <span className="text-gray-400">4</span>,
                substeps: [
                    {
                        name: "Predict",
                        componentKey: "predict",
                        step: 0
                    }
                ]
            },
            {
                name: "Scenarios",
                componentKey: "scenarios",
                status: "pending" as const,
                step: 3,
                icon: <span className="text-gray-400">4</span>,
                substeps: [
                    {
                        name: "Scenarios",
                        componentKey: "scenarios",
                        step: 0
                    }
                ]
            }
        ];

        const steps = [
            {
                name: "Analysis Type",
                componentKey: "analysis-type",
                status: "current" as const,
                step: 0,
                icon: <span className="text-gray-400">1</span>,
                description: "This step defines the goal of your analysis. Are you trying to predict future trends, group similar customers, or understand relationships between variables?",
                substeps: [
                    {
                        name: "Select Analysis Type",
                        componentKey: "analysis-type",
                        step: 0,
                    }
                ]
            },
            {
                name: "Dataset",
                componentKey: "dataset-selection",
                status: "pending" as const,
                step: 1,
                icon: <span className="text-gray-400">2</span>,
                substeps: [
                    {
                        name: "Select Dataset",
                        componentKey: "dataset-selection",
                        step: 0,
                    },
                    {
                        name: "Series Configuration",
                        componentKey: "series-configuration",
                        step: 1,
                    },
                    {
                        name: "Transform Data",
                        componentKey: "transform-data",
                        step: 2,
                    }
                ]
            },
            {
                name: "Diagnose Data",
                componentKey: "diagnose-data",
                status: "pending" as const,
                step: 2,
                icon: <span className="text-gray-400">3</span>,
                substeps: [
                    {
                        name: "Adjust Break Points",
                        componentKey: "adjust-break-points",
                        step: 0
                    },
                    {
                        name: "Adjust Outliers",
                        componentKey: "adjust-outliers",
                        step: 1
                    },
                    {
                        name: "Seasonality and Trends",
                        componentKey: "seasonality-and-trends",
                        step: 2
                    }
                ]
            },
            {
                name: "Evaluate Features",
                componentKey: "evaluate-features",
                status: "pending" as const,
                step: 3,
                icon: <span className="text-gray-400">4</span>,
                substeps: [
                    {
                        name: "Settings",
                        componentKey: "exog-dataset-selection",
                        step: 0
                    },
                    {
                        name: "Feature Importance",
                        componentKey: "exog-correlations",
                        step: 1
                    }
                ]
            },
            {
                name: "Modeling",
                componentKey: "evaluate-models",
                status: "pending" as const,
                step: 3,
                icon: <span className="text-gray-400">5</span>,
                substeps: [
                    {
                        name: "Settings",
                        componentKey: "model-parameters",
                        step: 0
                    },
                    {
                        name: "View Models",
                        componentKey: "view-models",
                        step: 1
                    }
                ]
            },
            {
                name: "Forecast",
                componentKey: "forecast-step",
                status: "pending" as const,
                step: 3,
                icon: <span className="text-gray-400">6</span>,
                substeps: [
                    {
                        name: "Forecast",
                        componentKey: "forecast",
                        step: 0
                    },
                    {
                        name: "View Models",
                        componentKey: "risk-analysis",
                        step: 1
                    }
                ]
            }
        ];

        updateSteps(isChurnAnalysis ? churnSteps : steps);
    }, [updateSteps, state.mlFlow.analysis_type]);

    return (
        <div>
            <MLFlowRenderer />
        </div>
    );
}