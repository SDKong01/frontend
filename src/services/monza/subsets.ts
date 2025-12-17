import { get, post } from "@/utilities/apis";
import { AxiosResponse } from "axios";
import { baseSubsetsUrl } from "./urls";
import { Subset, PaginatedSubset } from "@/types/monza/subsets";

const DEFAULT_SCHEMA = process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";

export const fetchSubsets = async (
    schemaName: string = DEFAULT_SCHEMA,
    suffix: string = "_senna",
): Promise<PaginatedSubset> => {
    return get<PaginatedSubset>(
        `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseSubsetsUrl}/?schema_name=${schemaName}&suffix=${suffix}`,
        {},
        "monza"
    ).then((response: AxiosResponse<PaginatedSubset>) => {
        return response.data;
    }).catch((error) => {
        throw error;
    });
}

export const createSubset = async (
    name: string,
    query: Record<string, any>,
    description?: string,
): Promise<Subset> => {
    // console.log("Creating subset with query:", query);
    // const queryStr = encodeURIComponent(JSON.stringify(query));
    const payload = {
        name: name,
        query: query,
        description: description,
    };

    return post<Subset>(
        `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseSubsetsUrl}/`,
        payload,
        {},
        "monza"
    ).then((response: AxiosResponse<Subset>) => {
        return response.data;
    }).catch((error) => {
        throw error;
    });
}

export const fetchSubsetData = async (
    scheman_name: string,
    subset_name: string,
): Promise<Record<string, any>[]> => {
    return get<Record<string, any>[]>(
        `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseSubsetsUrl}/${scheman_name}/${subset_name}/data`,
        {},
        "monza"
    ).then((response: AxiosResponse<Record<string, any>[]>) => {
        return response.data;
    }).catch((error) => {
        throw error;
    });
}