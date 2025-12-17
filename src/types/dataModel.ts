
export type ModelType = "dim" | "fact" | "subset" | "ktable";

export type TypeOfTest = "not_null" | "unique" | "accepted_values" | "relationship";

export interface ColumnTest {
    test_type: TypeOfTest;
    params: Record<string, any>;
}

export interface ModelColumn {
    name: string;
    data_type: string;
    tests: ColumnTest[];
    description?: string;
    beauty_name?: string;
}

export interface DataModel {
    name: string;
    model_type: ModelType;
    columns: ModelColumn[];
    description?: string;
    beauty_name: string;
}