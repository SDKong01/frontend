import { get, patch, post } from "@/utilities/apis";
import { AxiosResponse } from "axios";
import { pipelineUrl, deployPipelineUrl, triggerPipelineUrl } from "./urls";
import { Pipeline, ListPipelines } from "@/types/dataPipeline";


export const fetchPipeline = async (id: string, compute_models: boolean = false): Promise<Pipeline> => {
    return get(`${pipelineUrl}/${id}?compute_models=${compute_models}`, {}, "kimball").then((response) => {
        const data = response.data as any;
        const pipeline: Pipeline = {
            id: data.id,
            version: data.version,
            name: data.name,
            steps: data.steps,
            metadata: data.metadata,
            config: data.config,
            current_schemas: data.current_schemas || null,
            current_previews: data.current_previews || null,
            data_models: data.data_models || []
        };
        return pipeline;
    }).catch((error) => {
        throw error;
    });
};

export const updatePipelineService = async (id: string, data: any, replace_steps: boolean = false): Promise<Pipeline> => {
    return patch(`${pipelineUrl}/${id}?replace_steps=${replace_steps}`, data, "kimball").then((response) => {
        const pipeline: Pipeline = {
            id: response.data.id,
            version: response.data.version,
            name: response.data.name,
            steps: response.data.steps,
            metadata: response.data.metadata,
            config: response.data.config,
            current_schemas: response.data.current_schemas || null,
            current_previews: response.data.current_previews || null,
            data_models: response.data.data_models || []
        };
        return pipeline;
    }).catch((error) => {
        throw error;
    });
};



export const createPipeline = async (data: Record<string, any>): Promise<Pipeline> => {
    return post(`${pipelineUrl}`, data, {}, "kimball").then((response) => {
        const responseData = response.data as any;
        const pipeline: Pipeline = {
            id: responseData.id,
            version: responseData.version,
            name: responseData.name,
            description: responseData.description,
            steps: responseData.steps,
            metadata: responseData.metadata,
            config: responseData.config,
            current_schemas: responseData.current_schemas || null,
            current_previews: responseData.current_previews || null,
            data_models: responseData.data_models || [],
            createdAt: responseData.createdAt,
            updatedAt: responseData.updatedAt,
            extra: responseData.extra,
            schema_stack: responseData.schema_stack,
            preview_stack: responseData.preview_stack
        };
        return pipeline;
    }).catch((error) => {
        throw error;
    });
};

export const triggerPipelineService = async (dag_id: string): Promise<AxiosResponse | null> => {
    try {
        const response = await post(triggerPipelineUrl(dag_id), {}, {}, "kimball");
        return response;
    } catch {
        // Silently ignore errors and return null
        return null;
    }
};

interface iPaginatedPipelines {
    total_count: number;
    page: number;
    page_size: number;
    pages: number;
    next_page: number | null;
    previous_page: number | null;
    items: ListPipelines[];
}

export const listPipelinesService = async (): Promise<iPaginatedPipelines> => {
    return get(`${pipelineUrl}`, {}, "kimball").then((response) => {
        const data = response.data as any;
        const paginatedPipelines: iPaginatedPipelines = {
            total_count: data.total_count,
            page: data.page,
            page_size: data.page_size,
            pages: data.pages,
            next_page: data.next_page,
            previous_page: data.previous_page,
            items: data.data.map((item: any) => ({
                id: item.id,
                name: item.name,
                status: item.status,
                updated_at: item.updated_at,
                dag_id: item.dag_id,
                is_complete: item.is_complete,          
                is_active: item.is_active,
                schedule_interval: item.schedule_interval || null,
            })),
        };
        return paginatedPipelines;
    }).catch((error) => {
        throw error;
    });
}

export const deployPipelineService = async (pipeline_id: string): Promise<AxiosResponse> => {
    return get(deployPipelineUrl(pipeline_id), {}, "kimball").then((response) => {  
        return response;
    }).catch((error) => {
        throw error;
    });
}