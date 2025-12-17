
export interface PipelineStep {
    id: number;
    type: string;
    params: Record<string, any>;
    retry?: number;
    retry_delay?: number;
    beauty_changes?: string[];
}

export interface ColumnSchema {
    column_name: string;
    data_type: string;
    nulls_percent: number;
    if_nulls: string;
    is_measure: boolean;
    can_be_measure: boolean;
    extra_format: string;
    unique_values?: string[];
    is_pk: boolean;
}

export interface SchemaData {
    id: string;
    columns: ColumnSchema[];
}

export interface PreviewData {
    id: string;
    index: number;
    data: Record<string, any>[];
}

export interface SchemaDataIndex {
    id: string;
    index: number;
    schema: SchemaData;
}

// export interface Pipeline {
//     id: string;
//     name: string;
//     description?: string;
//     version: number;
//     config: Record<string, any>;
//     metadata: Record<string, any>;
//     steps: PipelineStep[];
//     // schema_stacks: iSchemaDataIndex[];
//     // preview_stacks: iPreviewData[];
//     current_schemas: SchemaData[] | null;
//     current_previews: PreviewData[] | null;
//     data_models: import("./dataModel").DataModel[];
// }

export interface ListPipelines {
    id: string;
    name: string;
    status: string;
    updated_at: string;
    dag_id: string;
    is_complete: boolean;
    is_active?: boolean;
    schedule_interval?: string | null;
}

export type Pipeline = {
    id: string;
    name: string;
    description?: string;
    config: Record<string, any>;
    metadata: Record<string, any>;
    steps: Record<string, any>[];
    version?: number;
    createdAt?: string;
    updatedAt?: string;
    extra?: Record<string, any>;
    schema_stack?: Schemas[][];
    preview_stack?: PreviewData[][]; 
    current_schemas?: SchemaData[] | null;
    current_previews?: PreviewData[] | null;
    data_models: import("./dataModel").DataModel[];
}

export type Schemas = {
    id: string;
    columns: any[];
}

// export type PreviewData = {
//     id: string;
//     data: any[];
// }