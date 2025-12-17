import { 
    UPDATE_DATASET, 
    SET_GROUP_BY, 
    UPDATE_FILTERS, 
    UPDATE_FIELDS, 
    SET_PIVOT, 
    RESET_QUERY, 
    UPDATE_DATASET_STATS,
    DataPreparationAction,
    QueryAction,
    DatasetRow,
    DatasetStats,
    ColumnDef,
    Filter
} from "./actions";

// State Types
export interface DataPreparationState {
    dataset: DatasetRow[];
    columnsDef: ColumnDef[];
    datasetStats: DatasetStats[];
}

export interface QueryState {
    groupBy: string[];
    fields: string[];
    filters: Filter[];
    pivot: string;
}

// Reducers
export const dataPreparationReducer = (
    state: DataPreparationState, 
    action: DataPreparationAction
): DataPreparationState => {
    switch (action.type) {
        case UPDATE_DATASET:
            const _columnsDef = Object.keys(action.payload[0]).map((field) => ({
                headerName: field,
                headerClass: 'ag-grid-slate bg-slate-50 text-slate-900',
                headerTooltip: field,
                field: field,
                sortable: true,
                flex: 1,
            }));
            return {
                ...state,
                dataset: action.payload,
                columnsDef: _columnsDef
            };
        case UPDATE_DATASET_STATS:
            return {
                ...state,
                datasetStats: action.payload
            };
        default:
            return state;
    }
};

export const queryReducer = (
    state: QueryState, 
    action: QueryAction
): QueryState => {
    switch (action.type) {
        case SET_GROUP_BY:
            return {
                ...state,
                groupBy: action.payload
            };
        case UPDATE_FIELDS:
            return {
                ...state,
                fields: action.payload
            };
        case UPDATE_FILTERS:
            return {
                ...state,
                filters: action.payload
            };
        case SET_PIVOT:
            return {
                ...state,
                pivot: action.payload,
                groupBy: [],
                filters: [],
                fields: []
            };
        case RESET_QUERY:
            return {
                groupBy: [],
                fields: [],
                filters: [],
                pivot: ''
            };
        default:
            return state;
    }
};
