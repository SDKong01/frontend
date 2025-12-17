import { PaginatedResponse } from "../api";

export interface Subset {
    name: string;
    physical_name: string;
    description?: string;
    created_at?: string;
    updated_at?: string;
    owner?: string;
    tags?: string[];
    logo_url?: string;
}

export type PaginatedSubset = PaginatedResponse<Subset>;