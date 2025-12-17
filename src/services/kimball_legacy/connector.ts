import { get, post, del } from "@/utilities/apis";
import { AxiosResponse } from "axios";
import { connectorsUrl } from "./urls";
import { Connector, ListConnectors } from "@/types/connectors";


export const fetchConnector = async (id: string, client: string | null = null): Promise<Connector> => {
    return get(`${connectorsUrl}/${id}?client=${client}`, {}, "kimball").then((response) => {
        const data = response.data as Connector;
        const conn: Connector = {
            id: data.id,
            name: data.name,
            client: data.client,
            params: data.params || {},
            summary: data.summary || ""
        };
        return conn;
    }).catch((error) => {
        throw error;
    });
};



export const createConnector = async (data: Record<string, any>): Promise<Connector> => {
    return post(`${connectorsUrl}`, data, {}, "kimball").then((response) => {
        const responseData = response.data as any;
        const conn: Connector = {
            id: responseData.id,
            name: responseData.name,
            client: responseData.client,
            params: responseData.params || {},
            summary: responseData.summary || ""
        };
        return conn;
    }).catch((error) => {
        throw error;
    });
};

export const tryConnector = async (data: Record<string, any>): Promise<AxiosResponse> => {
    return post(`${connectorsUrl}/test_connection`, data, {}, "kimball").then((response) => {
        return response;
    }).catch((error) => {
        throw error;
    });
};


interface iPaginatedConns {
    total_count: number;
    page: number;
    page_size: number;
    pages: number;
    next_page: number | null;
    previous_page: number | null;
    items: ListConnectors[];
}

export const listConnectorService = async (): Promise<iPaginatedConns> => {
    return get(`${connectorsUrl}`, {}, "kimball").then((response) => {
        const data = response.data as {
            total_count: number;
            page: number;
            page_size: number;
            pages: number;
            next_page: number | null;
            previous_page: number | null;
            data: any[];
        };
        const paginatedconnst: iPaginatedConns = {
            total_count: data.total_count,
            page: data.page,
            page_size: data.page_size,
            pages: data.pages,
            next_page: data.next_page,
            previous_page: data.previous_page,
            items: data.data.map((item: any) => ({
                id: item.id,
                name: item.name,
                client: item.client,
                summary: item.summary || ""
            })),
        };
        return paginatedconnst;
    }).catch((error) => {
        throw error;
    });
}

export const deleteConnectorService = async (id: string) => {
    return del(`${connectorsUrl}/${id}`, "kimball").then(() => {
        return;
    }).catch((error) => {
        throw error;
    });
}