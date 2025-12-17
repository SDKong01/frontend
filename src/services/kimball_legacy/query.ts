import { get} from "@/utilities/apis";
import { AxiosResponse } from "axios";
import { queryUrl } from "./urls";


export const fetchQuery = async (id: string, queryParams: Record<string, any>): Promise<AxiosResponse> => {
    // stringify queryParams as JSON and encodeURIComponent for safe URL transmission
    const queryString = encodeURIComponent(JSON.stringify(queryParams));
    return get(`${queryUrl}/${id}?query=${queryString}`, {}, "kimball").then((response) => {
        return response;
    }).catch((error) => {
        throw error;
    });
};
