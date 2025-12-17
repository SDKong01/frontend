// services/monza/applicationService.ts
import { get } from "@/utilities/apis";
import XMLParser from "@/utilities/xml-parser";
import { ApplicationResponse} from "@/types/monza/monza";
import { baseApplicationUrl } from "./urls";


// Fetch the application list and parse XML to JSON
export const fetchApplicationList = async (): Promise<ApplicationResponse> => {
    try {

        const response = await get(
            `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseApplicationUrl}/list`, {}, "monza"
        );
        const xml = await response.data as string;
        const cubes = await XMLParser.parseSchemaXMLToJson(xml);
        return {
            success: true,
            data: cubes?.data || [],
            source: "monza_fast_api",
            timestamp: new Date().toISOString(),
            count: cubes?.data?.length || 0,
        };
    } catch (error) {
        throw new Error(`Failed to fetch application list: ${error instanceof Error ? error.message : String(error)}`);
    }
};


