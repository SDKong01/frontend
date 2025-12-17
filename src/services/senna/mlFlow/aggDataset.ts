import { post } from "@/utilities/apis";
import { Dataset } from "@/types/Datasets";
import { aggDatasetUrl } from "./urls";
import { algorithmPollingResult } from "@/types/senna/datasets";

interface AggDatasetParams {
    datasets: Dataset[];
}

export const runAggDatasetAnalysis = async (algorithm: string, params: AggDatasetParams): Promise<algorithmPollingResult> => {
    try {
        const response = await post<{ data: algorithmPollingResult }>(
            `${aggDatasetUrl}/${algorithm}/run`,
            params,
            {},
            "senna"
        );
        return response.data.data;
    } catch (error) {
        throw new Error(`Failed to fetch aggregated dataset: ${error instanceof Error ? error.message : String(error)}`);
    }
}