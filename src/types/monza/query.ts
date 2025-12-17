export type QueryParams = {
    filters: Array<{
        field: string;
        operator: string;
        value: any;
    }>;
    pivot?: Array<{
        pivot: string;
        values: string[];
    }>;
    table?: string;
    group_by?: string;
    fields?: Array<{
        field: string
        operator: string
    }>
    schema?: string;
};