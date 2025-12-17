import React, { createContext, useReducer, useContext, Dispatch, ReactNode } from 'react';
import { dataPreparationReducer, queryReducer, DataPreparationState, QueryState } from './reducers';
import { DataPreparationAction, QueryAction } from './actions';

const initialDataQueryState: DataPreparationState = {
    dataset: [],
    columnsDef: [],
    datasetStats: []
};

const initialQueryState: QueryState = {
    groupBy: [],
    fields: [],
    filters: [],
    pivot: ''
};

interface DataQueryContextType {
    dataQueryState: DataPreparationState;
    dataDispatch: Dispatch<DataPreparationAction>;
    queryState: QueryState;
    queryDispatch: Dispatch<QueryAction>;
}

const DataQueryContext = createContext<DataQueryContextType | undefined>(undefined);

interface DataQueryProviderProps {
    children: ReactNode;
}

export const DataQueryProvider = ({ children }: DataQueryProviderProps) => {
  const [dataQueryState, dataDispatch] = useReducer(dataPreparationReducer, initialDataQueryState);
  const [queryState, queryDispatch] = useReducer(queryReducer, initialQueryState);

  return (
    <DataQueryContext.Provider value={{ dataQueryState, dataDispatch, queryState, queryDispatch }}>
      {children} 
    </DataQueryContext.Provider>
  );
};

export const useDataQuery = (): DataQueryContextType => {
    const context = useContext(DataQueryContext);
    if (!context) {
        throw new Error('useDataQuery must be used within a DataQueryProvider');
    }

    return context;
};
