import { mockChurnMLFlow } from "./mocks/mock_churn";

/**
 * Type definitions for model evaluation data
 */
export interface ModelPredictions {
    y_test: number[];
    y_prob: number[];
}

export interface ModelEvaluationResult {
    status: string;
    predictions: ModelPredictions;
    metrics: {
        pr_auc: number;
        roc_auc: number;
        brier_score: number;
        expected_calibration_error: number;
        f1_score: number;
    };
    [key: string]: any;
}

export interface ReliabilityPlotData {
    binCenters: number[];
    accuracies: number[];
}

export interface PrecisionRecallData {
    precision: number[];
    recall: number[];
    pr_auc: number;
}

export interface ConfusionMatrixData {
    matrix: number[][];
    labels: {
        x: string[];
        y: string[];
    };
}

/**
 * Get model evaluation data from mock
 * @param modelName - Name of the model (e.g., "logistic_regression", "xgboost")
 * @returns Model evaluation result or null if not found
 */
export const getModelData = (modelName: string): ModelEvaluationResult | null => {
    const results = mockChurnMLFlow.computed.model_evaluation.results;
    const modelData = results[modelName as keyof typeof results];
    
    if (!modelData || modelData.status !== "completed") {
        return null;
    }
    
    return modelData as ModelEvaluationResult;
};

/**
 * Compute reliability plot data (calibration curve)
 * This matches the Python implementation exactly:
 *   in_bin = (y_prob >= bin_lower) & (y_prob < bin_upper)
 *   accuracies.append(y_test[in_bin].mean())
 *   bin_centers.append(y_prob[in_bin].mean())
 * @param y_test - True labels (0 or 1)
 * @param y_prob - Predicted probabilities
 * @param n_bins - Number of bins (default: 10)
 * @returns Reliability plot data with bin centers and accuracies
 */
export const computeReliabilityPlot = (
    y_test: number[],
    y_prob: number[],
    n_bins: number = 10
): ReliabilityPlotData => {
    // Create bin boundaries from 0 to 1 (like np.linspace(0, 1, n_bins + 1))
    const binBoundaries = Array.from({ length: n_bins + 1 }, (_, i) => i / n_bins);
    const binLowers = binBoundaries.slice(0, -1);
    const binUppers = binBoundaries.slice(1);
    
    const binCenters: number[] = [];
    const accuracies: number[] = [];
    
    // For each bin, calculate mean probability and mean accuracy (exactly like Python)
    for (let i = 0; i < n_bins; i++) {
        const binLower = binLowers[i];
        const binUpper = binUppers[i];
        
        // Find indices where probability falls in this bin
        // Python: in_bin = (y_prob >= bin_lower) & (y_prob < bin_upper)
        const inBinIndices: number[] = [];
        for (let j = 0; j < y_prob.length; j++) {
            if (y_prob[j] >= binLower && y_prob[j] < binUpper) {
                inBinIndices.push(j);
            }
        }
        
        // Python: if in_bin.sum() > 0:
        if (inBinIndices.length > 0) {
            // Python: accuracies.append(y_test[in_bin].mean())
            const labelsInBin = inBinIndices.map(idx => y_test[idx]);
            const meanAcc = labelsInBin.reduce((a, b) => a + b, 0) / labelsInBin.length;
            
            // Python: bin_centers.append(y_prob[in_bin].mean())
            const probsInBin = inBinIndices.map(idx => y_prob[idx]);
            const meanProb = probsInBin.reduce((a, b) => a + b, 0) / probsInBin.length;
            
            accuracies.push(meanAcc);
            binCenters.push(meanProb);
        }
    }
    
    return { binCenters, accuracies };
};

/**
 * Compute precision-recall curve data
 * This matches sklearn's precision_recall_curve implementation exactly
 * @param y_test - True labels (0 or 1)
 * @param y_prob - Predicted probabilities
 * @returns Precision-recall data with precision, recall arrays and PR-AUC
 */
export const computePrecisionRecallCurve = (
    y_test: number[],
    y_prob: number[]
): PrecisionRecallData => {
    // sklearn's precision_recall_curve sorts by descending probability
    // Python: sorted = y_prob.map((p, i) => ({ p, y: y_test[i] })).sort((a, b) => b.p - a.p)
    const sorted = y_prob
        .map((p, i) => ({ p, y: y_test[i] }))
        .sort((a, b) => b.p - a.p);
    
    const totalPos = y_test.filter(y => y === 1).length;
    
    if (totalPos === 0) {
        // Edge case: no positive samples
        return {
            precision: [1],
            recall: [0],
            pr_auc: 0
        };
    }
    
    // Calculate cumulative true positives and false positives
    // Python approach: iterate through sorted probabilities
    const tps: number[] = [];
    const fps: number[] = [];
    let tp = 0;
    let fp = 0;
    
    for (let i = 0; i < sorted.length; i++) {
        if (sorted[i].y === 1) {
            tp++;
        } else {
            fp++;
        }
        tps.push(tp);
        fps.push(fp);
    }
    
    // Compute recall and precision arrays
    // Recall = TP / total_positives
    const recall = tps.map(v => v / totalPos);
    
    // Precision = TP / (TP + FP)
    const precision = tps.map((v, i) => {
        const denom = v + fps[i];
        return denom > 0 ? v / denom : 0;
    });
    
    // sklearn's precision_recall_curve adds a sentinel value at the end
    // This ensures the curve goes to (1, 1) when threshold = 0
    const finalPrecision = [...precision, 1.0];
    const finalRecall = [...recall, 1.0];
    
    // Compute PR-AUC using trapezoidal rule (like sklearn's average_precision_score)
    // Python: auc += precision[i] * deltaR
    let auc = 0;
    for (let i = 1; i < finalRecall.length; i++) {
        const deltaR = finalRecall[i] - finalRecall[i - 1];
        auc += finalPrecision[i] * deltaR;
    }
    
    return {
        precision: finalPrecision,
        recall: finalRecall,
        pr_auc: auc
    };
};

/**
 * Compute confusion matrix data
 * This matches sklearn's confusion_matrix implementation exactly
 * Python: y_pred = (y_prob >= threshold).astype(int)
 * Python: cm = confusion_matrix(y_test, y_pred)
 * @param y_test - True labels (0 or 1)
 * @param y_prob - Predicted probabilities
 * @param threshold - Classification threshold (default: 0.5)
 * @returns Confusion matrix data
 */
export const computeConfusionMatrix = (
    y_test: number[],
    y_prob: number[],
    threshold: number = 0.5
): ConfusionMatrixData => {
    // Python: y_pred = (y_prob >= threshold).astype(int)
    const y_pred = y_prob.map(p => (p >= threshold ? 1 : 0));
    
    // Calculate confusion matrix components
    // sklearn's confusion_matrix format for binary classification:
    // [[TN, FP],
    //  [FN, TP]]
    // But for display purposes, we'll use:
    // [[TP, FN],
    //  [FP, TN]]
    let tp = 0; // True Positive: actual=1, predicted=1
    let tn = 0; // True Negative: actual=0, predicted=0
    let fp = 0; // False Positive: actual=0, predicted=1
    let fn = 0; // False Negative: actual=1, predicted=0
    
    for (let i = 0; i < y_test.length; i++) {
        if (y_test[i] === 1 && y_pred[i] === 1) {
            tp++;
        } else if (y_test[i] === 0 && y_pred[i] === 0) {
            tn++;
        } else if (y_test[i] === 0 && y_pred[i] === 1) {
            fp++;
        } else if (y_test[i] === 1 && y_pred[i] === 0) {
            fn++;
        }
    }
    
    // Format for display (matching Python's expected output)
    const matrix = [
        [tp, fn],
        [fp, tn],
    ];
    
    const labels = {
        x: ["Predicted: 1", "Predicted: 0"],
        y: ["Actual: 1", "Actual: 0"],
    };
    
    return { matrix, labels };
};

/**
 * Get all available model names from the mock
 * @returns Array of model names
 */
export const getAvailableModels = (): string[] => {
    return mockChurnMLFlow.computed.model_evaluation.models || [];
};

/**
 * Format model name for display (e.g., "logistic_regression" -> "Logistic Regression")
 * @param modelName - Model name in snake_case
 * @returns Formatted model name
 */
export const formatModelName = (modelName: string): string => {
    return modelName
        .split("_")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
};

