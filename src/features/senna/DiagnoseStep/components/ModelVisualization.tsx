"use client";
import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MultiSelectPills, MultiSelectOption } from "@/components/ui/MultiSelectPills";
import Plot from "react-plotly.js";
import {
    getModelData,
    getAvailableModels,
    formatModelName,
    computeReliabilityPlot,
    computePrecisionRecallCurve,
    computeConfusionMatrix,
} from "@/services/senna/mlFlow/modelEvaluationUtils";

const AVAILABLE_MODELS: MultiSelectOption[] = getAvailableModels().map(model => ({
    value: model,
    label: formatModelName(model),
}));

export const ModelVisualization = () => {
    const [selectedModels, setSelectedModels] = useState<string[]>([
        "logistic_regression",
        "xgboost",
    ]);

    const handleRefresh = () => {
        console.log("Refreshing visualization for:", selectedModels);
        // TODO: Implement refresh logic
    };

    // Reliability Plot Component - Using utility function (matches Python exactly)
    const ReliabilityPlot: React.FC<any> = ({ modelData, modelName }) => {
        const { binCenters, accuracies } = useMemo(() => {
            const y_test = modelData.predictions.y_test;
            const y_prob = modelData.predictions.y_prob;
            return computeReliabilityPlot(y_test, y_prob, 10);
        }, [modelData]);
    
        // Prepare traces (matching Python's go.Figure structure)
        const data = [
            {
                x: [0, 1],
                y: [0, 1],
                type: "scatter" as const,
                mode: "lines" as const,
                name: "Perfect Calibration",
                line: { dash: "dash" as const, color: "gray" },
            },
            {
                x: binCenters,
                y: accuracies,
                type: "scatter" as const,
                mode: "lines+markers" as const,
                name: modelName,
                line: { color: "#3b82f6", width: 3 },
                marker: { size: 8, color: "#3b82f6" },
            },
        ];
    
        const layout = {
            title: { text: `Reliability Plot - ${modelName}` },
            xaxis: { title: { text: "Mean Predicted Probability" } },
            yaxis: { title: { text: "Fraction of Positives" } },
            showlegend: true,
            height: 350,
            margin: { t: 60, r: 50, b: 60, l: 60 },
            plot_bgcolor: "white",
            paper_bgcolor: "white",
        };
    
        return (
            <Plot
                data={data}
                layout={layout}
                config={{ displayModeBar: false }}
                style={{ width: "100%", height: "350px" }}
            />
        );
    };
    

    // Precision-Recall Curve Component - Using utility function (matches Python exactly)
    const PrecisionRecallCurve: React.FC<any> = ({ modelData, modelName }) => {
        const { precision, recall, pr_auc } = useMemo(() => {
            const y_test = modelData.predictions.y_test;
            const y_prob = modelData.predictions.y_prob;
            return computePrecisionRecallCurve(y_test, y_prob);
        }, [modelData]);
    
        // Prepare trace (matching Python's go.Figure structure)
        const data = [
            {
                x: recall,
                y: precision,
                type: "scatter" as const,
                mode: "lines" as const,
                name: `${modelName} (AUC = ${pr_auc.toFixed(3)})`,
                fill: "tozeroy" as const,
                fillcolor: "rgba(16, 185, 129, 0.2)",
                line: { color: "#10b981", width: 3 },
            },
        ];
    
        const layout = {
            title: { text: `Precision-Recall Curve - ${modelName}` },
            xaxis: { title: { text: "Recall" } },
            yaxis: { title: { text: "Precision" } },
            showlegend: true,
            height: 350,
            margin: { t: 60, r: 50, b: 60, l: 60 },
            plot_bgcolor: "white",
            paper_bgcolor: "white",
        };
    
        return (
            <Plot
                data={data}
                layout={layout}
                config={{ displayModeBar: false }}
                style={{ width: "100%", height: "350px" }}
            />
        );
    };
    

    // Confusion Matrix Component - Using utility function (matches Python exactly)
    const ConfusionMatrix: React.FC<any> = ({ modelData, modelName }) => {
        const { matrix, labels } = useMemo(() => {
            const y_test = modelData.predictions.y_test;
            const y_prob = modelData.predictions.y_prob;
            return computeConfusionMatrix(y_test, y_prob, 0.5);
        }, [modelData]);
    
        // Prepare heatmap trace (matching Python's go.Heatmap structure)
        const data = [
            {
                z: matrix,
                x: labels.x,
                y: labels.y,
                type: "heatmap" as const,
                colorscale: "Blues",
                showscale: true,
                text: matrix.map(row => row.map(v => v.toString())),
                texttemplate: "%{text}",
                textfont: { size: 14, color: "white" },
                colorbar: {
                    title: { text: "Count" },
                },
            } as any,
        ];
    
        const layout = {
            title: { text: `Confusion Matrix - ${modelName}` },
            xaxis: { title: { text: "" } },
            yaxis: { title: { text: "" } },
            height: 350,
            margin: { t: 60, r: 50, b: 60, l: 60 },
            plot_bgcolor: "white",
            paper_bgcolor: "white",
        };
    
        return (
            <Plot
                data={data}
                layout={layout}
                config={{ displayModeBar: false }}
                style={{ width: "100%", height: "350px" }}
            />
        );
    };
    

    return (
        <div className="w-full space-y-8 pb-32">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Model Visualization</h2>

                {/* Model Selection */}
                <div className="flex gap-4 flex-col">
                    <p className="text-sm font-medium text-gray-700 whitespace-nowrap">
                        Choose models to visualize metrics:
                    </p>
                    <div className="flex gap-4 items-center">
                        <MultiSelectPills
                            options={AVAILABLE_MODELS}
                            selected={selectedModels}
                            onChange={setSelectedModels}
                            className="flex-1"
                        />
                        <Button
                            onClick={handleRefresh}
                            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Refresh
                        </Button>
                    </div>
                </div>
            </div>

            {/* Model Sections */}
            {selectedModels.map((modelValue) => {
                const modelData = getModelData(modelValue);
                if (!modelData) return null;
                const modelName = formatModelName(modelValue);

                return (
                    <div key={modelValue} className="space-y-6">
                        <h3 className="text-xl font-bold text-gray-900">{modelName}</h3>

                        {/* Three Charts Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Reliability Plot */}
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3">Reliability Plot</h4>
                                <ReliabilityPlot modelData={modelData} modelName={modelName} />
                            </div>

                            {/* Precision-Recall Curve */}
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3">Precision-Recall Curve</h4>
                                <PrecisionRecallCurve modelData={modelData} modelName={modelName} />
                            </div>

                            {/* Confusion Matrix */}
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <h4 className="text-sm font-semibold text-gray-700 mb-3">Confusion Matrix</h4>
                                <ConfusionMatrix modelData={modelData} modelName={modelName} />
                            </div>
                        </div>
                    </div>
                );
            })}

            {selectedModels.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    <p>Please select at least one model to visualize.</p>
                </div>
            )}
        </div>
    );
};

