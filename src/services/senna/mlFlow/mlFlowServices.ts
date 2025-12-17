import { get, post, patch } from "@/utilities/apis";
import { AnalisysTypeDescription, MLFlow } from "@/types/MLFlow";
import { baseAnalysisTypeUrl, baseMLFlowUrl } from "./urls";

export const fetchAnalysisTypes = async (): Promise<AnalisysTypeDescription[]> => {
    try {
        const response = await get(`${baseAnalysisTypeUrl}`);
        if (!Array.isArray(response.data)) {
            throw new Error("Invalid response format");
        }
        return response.data.map((item: unknown) => {
            // Type guard to ensure item is an object with expected structure
            if (typeof item === 'object' && item !== null) {
                const analysisItem = item as Record<string, unknown>;
                return {
                    id: analysisItem.id as string,
                    name: analysisItem.name as string,
                    description: analysisItem.description as string,
                    type: analysisItem.type as string,
                    is_active: analysisItem.is_active as boolean,
                    subtypes: analysisItem.subtypes as string[] | undefined,
                };
            }
            throw new Error("Invalid item structure in response");
        });
    } catch (error) {
        throw new Error(`Failed to fetch analysis types: ${error instanceof Error ? error.message : String(error)}`);
    }
};

export const createMLFlow = async (mlFlowData: Partial<MLFlow>): Promise<MLFlow> => {
    try {
        const response = await post<{ data: MLFlow }>(
            baseMLFlowUrl,
            mlFlowData,
            {},
            "senna"
        );
        return response.data.data;
    } catch (error) {
        throw new Error(`Failed to create MLFlow: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const getMLFlowById = async (flowId: string): Promise<MLFlow> => {
    try {
        const response = await get<{ data: MLFlow }>(
            `${baseMLFlowUrl}/${flowId}`,
            {},
            "senna"
        );
        return response.data.data;
    } catch (error) {
        throw new Error(`Failed to get MLFlow: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const patchMLFlow = async (flowId: string, mlFlowData: Partial<MLFlow>): Promise<MLFlow> => {
    try {
        const response = await patch<{ data: MLFlow }>(
            `${baseMLFlowUrl}/${flowId}`,
            mlFlowData,
            "senna"
        );
        return response.data.data;
    }
    catch (error) {
        throw new Error(`Failed to patch MLFlow: ${error instanceof Error ? error.message : String(error)}`);
    }
}

export const updateMLFlow = async (mlFlowData: Partial<MLFlow>): Promise<Record<string, any>> => {
    try {
        const response = await patch<{ data: MLFlow }>(
            `${baseMLFlowUrl}/&flow_id=${mlFlowData.id}`,
            {
                name: mlFlowData.name,
                description: mlFlowData.description,
                computed: mlFlowData.computed,
                parameters: mlFlowData.parameters,
            },
            "senna"
        );
        return response.data.data;
    } catch (error) {
        throw new Error(`Failed to upsert MLFlow data: ${error instanceof Error ? error.message : String(error)}`);
    }
}
