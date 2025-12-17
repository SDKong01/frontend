import { get, del } from "@/utilities/apis";
import { ktablesUrl } from "./urls";
import { KTable } from "@/types/kTable";

interface iPaginatedKTables {
    total_count: number;
    page: number;
    page_size: number;
    pages: number;
    next_page: number | null;
    previous_page: number | null;
    items: KTable[];
}

export const listKTablesService = async (): Promise<iPaginatedKTables> => {
    return get(`${ktablesUrl}`, {}, "kimball").then((response) => {
        const data = response.data as {
            total_count: number;
            page: number;
            page_size: number;
            pages: number;
            next_page: number | null;
            previous_page: number | null;
            data: any[];
        };
        const paginatedKTables: iPaginatedKTables = {
            total_count: data.total_count,
            page: data.page,
            page_size: data.page_size,
            pages: data.pages,
            next_page: data.next_page,
            previous_page: data.previous_page,
            items: data.data.map((item: any) => ({
                id: item.id,
                name: item.name,
                created_at: item.created_at,
                updated_at: item.updated_at,
            })),
        };
        return paginatedKTables;
    }).catch((error) => {
        throw error;
    });
}

export const deleteKtableService = async (ktableId: string): Promise<void> => {
    return del(`${ktablesUrl}/${ktableId}`, "kimball").then(() => {
        return;
    }).catch((error) => {
        throw error;
    });
}