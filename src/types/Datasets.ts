export type Dataset = {
    id: string;
    name: string;
    dataset_type: string;
    description?: string;
    date_column?: string;
    date_grain?: string;
    begin_date?: string;
    end_date?: string;
    target_columns?: string[];
    default_target_column?: string;
    default_training_percentage?: number;
    default_forecast?: number;
    owner?: string;
    tags?: string[];
    rows_count?: number;
    columns_count?: number;
    stats?: Record<string, unknown>;
    features?: string[];
    collection_name?: string;
    data_modeling?: string;
    breakpoints?: string[];
    outliers?: string[];
    created_at?: string;
    updated_at?: string;
}