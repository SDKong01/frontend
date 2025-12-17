// Action Types
export const UPDATE_DATASET = 'UPDATE_DATASET';
export const UPDATE_DATASET_STATS = 'UPDATE_DATASET_STATS';

export const SET_GROUP_BY = 'SET_GROUP_BY';
export const UPDATE_FIELDS = 'UPDATE_FIELDS';
export const UPDATE_FILTERS = 'UPDATE_FILTERS';
export const SET_PIVOT = 'SET_PIVOT';
export const RESET_QUERY = 'RESET_QUERY';

// Types
export type DatasetRow = Record<string, any>;

export interface DatasetStats {
  [key: string]: any;
}

export interface ColumnDef {
  headerName: string;
  headerClass: string;
  headerTooltip: string;
  field: string;
  sortable: boolean;
  flex: number;
}

export interface Filter {
  field: string;
  operator: string;
  value: any;
}

// Action Creators
export const updateDataset = (dataset: DatasetRow[]) => ({
  type: UPDATE_DATASET,
  payload: dataset
} as const);

export const updateDatasetStats = (datasetStats: DatasetStats[]) => ({
  type: UPDATE_DATASET_STATS,
  payload: datasetStats
} as const);

export const setGroupBy = (groupBy: string[]) => ({
  type: SET_GROUP_BY,
  payload: groupBy
} as const);

export const updateFields = (fields: string[]) => ({
  type: UPDATE_FIELDS,
  payload: fields
} as const);

export const updateFilters = (filters: Filter[]) => ({
  type: UPDATE_FILTERS,
  payload: filters
} as const);

export const setPivot = (pivot: string) => ({
  type: SET_PIVOT,
  payload: pivot
} as const);

export const resetQuery = () => ({
  type: RESET_QUERY,
  payload: null
} as const);

// Action Types Union
export type DataPreparationAction =
  | ReturnType<typeof updateDataset>
  | ReturnType<typeof updateDatasetStats>;

export type QueryAction =
  | ReturnType<typeof setGroupBy>
  | ReturnType<typeof updateFields>
  | ReturnType<typeof updateFilters>
  | ReturnType<typeof setPivot>
  | ReturnType<typeof resetQuery>;
