import { get } from "@/utilities/apis";

export const getSliceFields = async (schema_name: string, query: Record<string, any>, column_name: string): Promise<string[]> => {
    const queryCopy = { ...query };
    queryCopy["distinct_field"] = column_name;

    const queryParams = encodeURIComponent(JSON.stringify(queryCopy));

    try {
        const response = await get<string[]>(
            `${process.env.NEXT_PUBLIC_MONZA_API_URL}/ktable/${schema_name}/${query["table"]}/data?query_params=${queryParams}`,
            {},
            "monza"
        );
        return response.data;
    } catch (error) {
        throw new Error(
            `Failed to fetch distinct values for column "${column_name}": ${error instanceof Error ? error.message : String(error)}`
        );
    }
}

export const getDatasetStats = async (schema_name: string, query: Record<string, any>): Promise<Record<string, any>[]> => {
    const queryCopy = { ...query };

    const queryParams = encodeURIComponent(JSON.stringify(queryCopy));

    try {
        const response = await get<Record<string, any>[]>(
            `${process.env.NEXT_PUBLIC_MONZA_API_URL}/ktable/${schema_name}/${query["table"]}/stats?query_params=${queryParams}`,
            {},
            "monza"
        );
        console.log("Fetched dataset stats:", response);
        return response.data ;
    } catch (error) {
        throw new Error(
            `Failed to fetch stats": ${error instanceof Error ? error.message : String(error)}`
        );
    }
}