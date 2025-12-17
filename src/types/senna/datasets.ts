
export type algorithmResult = {
    data: {
        raw: Record<string, any>[];
        aggregations: Record<string, any>[];
    },
    visualization?: Record<string, any>;
    metadata?: Record<string, any>;
}
    
export type algorithm = {
    name: string
    version: string
    parameters?: Record<string, any>;
    execution?: {
        started_at: Date;
        finished_at: Date;
        duration_ms: number;
    };
}

export type algorithmResponse = {
    algorithm: algorithm;
    result: algorithmResult;
    warnings?: string[];
    errors?: string[];
}

export type algorithmPollingResult = {
    loading_percent: number;
    is_broken: boolean;
    result: algorithmResult | null;
    attempt: number;
    error_details?: string;
}