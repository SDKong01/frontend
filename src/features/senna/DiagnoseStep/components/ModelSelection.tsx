"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MultiSelectPills, MultiSelectOption } from "@/components/ui/MultiSelectPills";

const AVAILABLE_MODELS: MultiSelectOption[] = [
  { value: "logistic-regression", label: "Logistic Regression" },
  { value: "xgboost", label: "XGBoost" },
  { value: "random-forest", label: "Random Forest" },
  { value: "neural-network", label: "Neural Network" },
  { value: "svm", label: "SVM" },
];

interface ModelPerformance {
  model: string;
  prAuc: string;
  auroc: string;
  brierScore: string;
  completedAt: string;
  description: string;
}

const MODEL_PERFORMANCES: Record<string, ModelPerformance> = {
  "logistic-regression": {
    model: "Logistic Regression",
    prAuc: "0.9971",
    auroc: "0.9998",
    brierScore: "0.0009",
    completedAt: "2025-10-09 11:42:17",
    description: "Splitting the dataset into training, validation, and testing subsets.",
  },
  xgboost: {
    model: "XGBoost",
    prAuc: "0.9933",
    auroc: "0.9997",
    brierScore: "0.008",
    completedAt: "2025-10-09 11:42:17",
    description: "Splitting the dataset into training, validation, and testing subsets.",
  },
};

export const ModelSelection = () => {
  const [selectedModels, setSelectedModels] = useState<string[]>(["xgboost"]);

  const handleConfirm = () => {
    console.log("Confirming model selection:", selectedModels);
    // TODO: Implement confirmation logic
  };
  return (
    <div className="w-full space-y-8 pb-32">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Select Model for Predictions
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          Choose models to use for generating predictions
        </p>
      </div>

      {/* Model Selection */}
      <div className="flex items-center gap-4">
        <MultiSelectPills
          options={AVAILABLE_MODELS}
          selected={selectedModels}
          onChange={setSelectedModels}
          className="flex-1"
        />
        <Button
          onClick={handleConfirm}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center gap-2"
          disabled={selectedModels.length === 0}
        >
          <Check className="w-4 h-4" />
          Confirm Selection
        </Button>
      </div>

      {/* Model Details Sections */}
      <div className="space-y-6">
        {selectedModels.map((modelValue) => {
          const performance = MODEL_PERFORMANCES[modelValue];
          if (!performance) return null;

          return (
            <div
              key={modelValue}
              className="bg-white rounded-lg border p-6"
            >
              {/* Model Title and Description */}
              <div className="mb-6">
                <h3 className="text-xl font-bold text-[#16A34A] mb-2">
                  {performance.model}
                </h3>
                <p className="text-sm text-gray-600">
                  {performance.description}
                </p>
              </div>

              {/* Performance Metrics */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-4">
                  Performance Metrics
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* PR-AUC */}
                  <div className="bg-[linear-gradient(180deg,_#FFFFFF_47.12%,_#E9FFF1_100%)] text-center rounded-b-lg p-4">
                    <p className="text-sm text-gray-600 mb-2">PR-AUC</p>
                    <p className="text-3xl font-bold text-green-700">
                      {performance.prAuc}
                    </p>
                  </div>

                  {/* AUROC */}
                  <div className="bg-[linear-gradient(180deg,_#FFFFFF_47.12%,_#E9FFF1_100%)] text-center rounded-b-lg p-4">
                    <p className="text-xs text-gray-600 mb-2">AUROC</p>
                    <p className="text-3xl font-bold text-green-700">
                      {performance.auroc}
                    </p>
                  </div>

                  {/* Brier Score */}
                  <div className="bg-[linear-gradient(180deg,_#FFFFFF_47.12%,_#E9FFF1_100%)] text-center rounded-b-lg p-4">
                    <p className="text-xs text-gray-600 mb-2">Brier Score</p>
                    <p className="text-3xl font-bold text-green-700">
                      {performance.brierScore}
                    </p>
                  </div>
                </div>

                {/* Timestamp */}
                <div className="mt-4 text-right">
                  <p className="text-xs text-gray-500">
                    Completed at: {performance.completedAt}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedModels.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p>Please select at least one model to view performance details.</p>
        </div>
      )}
    </div>
  );
};

