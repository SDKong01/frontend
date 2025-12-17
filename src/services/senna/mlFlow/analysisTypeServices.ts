import { get } from "@/utilities/apis";
import { AnalisysTypeDescription } from "@/types/MLFlow";
import { baseAnalysisTypeUrl } from "./urls";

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

export const fetchFirstStepsByAnalysisType = async (analysisType: string): Promise<string | null> => {
    try {
        const response = await get<{ data: { first_steps: string | null } }>(
            `${baseAnalysisTypeUrl}/${analysisType}/first_steps`
        );
        return response.data.data.first_steps;
    } catch (error) {
        throw new Error(`Failed to fetch first steps for analysis type ${analysisType}: ${error instanceof Error ? error.message : String(error)}`);
    }
};