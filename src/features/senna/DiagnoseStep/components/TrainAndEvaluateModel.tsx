"use client";
import { useState } from "react";
import { Play, ChevronUp, ChevronDown, CheckCircle2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MultiSelectPills, MultiSelectOption } from "@/components/ui/MultiSelectPills";
import { mockChurnMLFlow } from "@/services/senna/mlFlow/mocks/mock_churn";
import { useMockLoading } from "@/hooks/useMockLoading";

const AVAILABLE_MODELS: MultiSelectOption[] = [
    { value: "logistic-regression", label: "Logistic Regression" },
    { value: "xgboost", label: "XGBoost" },
    { value: "random-forest", label: "Random Forest" },
    { value: "neural-network", label: "Neural Network" },
    { value: "svm", label: "SVM" },
];

const MODEL_PIPELINE_STEPS = [
    {
        "id": "splitting-data",
        "title": "Splitting Data",
        "description": "Dividing dataset into train, validation, and test sets",
        "status": "completed",
        "completedAt": "2025-10-09 11:42:17",
        "info": [
            "Training set: 2024-01-01 to 2024-08-01 (15755 rows)",
            "Validation set: 2024-01-01 to 2024-08-01 (15755 rows)",
            "Test set: 2024-01-01 to 2024-08-01 (15755 rows)"
        ]
    },
    {
        "id": "processing-data",
        "title": "Processing Data",
        "description": "Scaling features and encoding categorical variables",
        "status": "completed",
        "completedAt": "2025-10-09 11:42:17",
        "info": [
            "Numeric features: Imputation (median) + Scaling",
            "Categorical features: Imputation (most frequent) + One-Hot Encoding",
            "Class imbalance ratio: 10.61:1"
        ]
    },
    {
        "id": "training-models",
        "title": "Training Models",
        "description": "Training Logistic Regression, XGBoost",
        "status": "warning",
        "completedAt": "2025-10-09 11:42:17",
        "info": [
            "Model trained: Logistic Regression, XGBoost",
            "Training Method: GridSearchCV (Logistic), Early Stopping (XGBoost)",
            "Cross-validation: 3-fold"
        ]
    },
    {
        "id": "calibration-evaluation",
        "title": "Calibration and Evaluation Models",
        "description": "Computing metrics and calibrating predictions",
        "status": "completed",
        "completedAt": "2025-10-09 11:42:17",
        "info": [
            "Model calibrated: Logistic Regression, XGBoost",
            "Calibration method: Logistic Regression on validation set"
        ]
    }
];

export const TrainAndEvaluateModel = () => {
    const [selectedModels, setSelectedModels] = useState<string[]>([
        "logistic-regression",
        "xgboost",
    ]);
    const [isPipelineExpanded, setIsPipelineExpanded] = useState(true);
    const loading = useMockLoading();

    const handleStartEvaluation = () => {
        console.log("Starting model evaluation with:", selectedModels);
        // TODO: Implement model evaluation logic
    };

    const getStatusIcon = (status: "completed" | "warning") => {
        if (status === "completed") {
            return <CheckCircle2 className="w-5 h-5 text-green-600" />;
        }
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Preparing training environment...</span>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8 pb-32">
            {/* Title */}
            <h2 className="text-2xl font-bold text-gray-900">
                Train and evaluate churn prediction models
            </h2>

            {/* Model Selection */}
            <div className="space-y-4">
                <p className="text-sm font-medium text-gray-700">
                    Choose models to train and evaluate:
                </p>
                <div className="flex items-center gap-4">
                    <MultiSelectPills
                        options={AVAILABLE_MODELS}
                        selected={selectedModels}
                        onChange={setSelectedModels}
                        className="flex-1"
                    />
                    <Button
                        onClick={handleStartEvaluation}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center gap-2"
                        disabled={selectedModels.length === 0}
                    >
                        <Play className="w-4 h-4" />
                        Start Model Evaluation
                    </Button>
                </div>
            </div>

            {/* Modeling Pipeline Section */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <button
                    onClick={() => setIsPipelineExpanded(!isPipelineExpanded)}
                    className="w-full bg-green-700 text-white px-6 py-4 flex items-center justify-between hover:bg-green-800 transition-colors"
                >
                    <span className="font-semibold text-lg">Modeling pipeline</span>
                    {isPipelineExpanded ? (
                        <ChevronUp className="w-5 h-5" />
                    ) : (
                        <ChevronDown className="w-5 h-5" />
                    )}
                </button>

                {isPipelineExpanded && (
                    <div className="p-6 space-y-4">
                        {MODEL_PIPELINE_STEPS?.map((step: any, index: number) => (
                            <div
                                key={step.id}
                                className={`pl-6 pb-6 ${index < MODEL_PIPELINE_STEPS.length - 1 ? "mb-6" : ""} ${step.status !== "completed" ? "opacity-50" : ""}`}
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1">
                                        <h3
                                            className={`text-lg font-semibold mb-1 ${step.status === "completed"
                                                ? "text-green-600"
                                                : "text-yellow-600"
                                                }`}
                                        >
                                            {step.title}
                                        </h3>
                                        <p className="text-sm text-gray-600 mb-3">
                                            {step.description}
                                        </p>
                                        <div className="space-y-1">
                                            {step.info.map((info: string, idx: number) => (
                                                <p key={idx} className="text-sm text-gray-700">
                                                    {info}
                                                </p>
                                            ))}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-2">
                                            Completed at: {step.completedAt}
                                        </p>
                                    </div>
                                    <div className="ml-4 flex items-center gap-2">
                                        {getStatusIcon(step.status)}
                                        {step.status === "warning" && (
                                            <input
                                                type="checkbox"
                                                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Model Performance Metrics Table */}
            <div className="overflow-hidden">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900">
                        Model Performance Metrics
                    </h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="px-6 py-3 text-left text-xs font-semibold text-green-700 uppercase tracking-wider">
                                    Model
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider bg-gray-100">
                                    PR-AUC
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider bg-gray-100">
                                    AUROC
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider bg-gray-100">
                                    Brier Score
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {Object.entries(mockChurnMLFlow.computed.model_evaluation.results).map(
                                ([modelKey, modelData], index) => (
                                    <tr
                                        key={modelKey}
                                        className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {modelKey.split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {modelData.metrics.pr_auc.toFixed(4)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {modelData.metrics.roc_auc.toFixed(4)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                            {modelData.metrics.brier_score.toFixed(4)}
                                        </td>
                                    </tr>
                                )
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

