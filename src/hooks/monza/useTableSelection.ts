import { useCallback } from "react";
import { DatabaseConnection } from "@/types/database";

export type TableSelectionApi = {
  handleTableSelection: (catalog: string, schema: string, tableName: string) => Promise<void>;
  xmlFetchError?: string;
  exploreError?: string;
};

type State = {
  connectionConfig: DatabaseConnection;
  setConnectionConfig: React.Dispatch<React.SetStateAction<DatabaseConnection>>;
  analyzeSelectedTable: (schema?: string, table?: string) => Promise<void>;
  setCubeDefinition: React.Dispatch<React.SetStateAction<any>>;
  cubeDefinition: any;
};

export function useTableSelection(state: State): TableSelectionApi {
  const {
    connectionConfig,
    setConnectionConfig,
    analyzeSelectedTable,
    setCubeDefinition,
    cubeDefinition,
  } = state;


  const handleTableSelection = useCallback(async (catalog: string, schema: string, tableName: string) => {
    const displayName = tableName.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase());
    
    // Update connection config with selected catalog and schema
    setConnectionConfig(prev => ({ ...prev, catalog, schema }));
    
    // Update cube definition with table information
    setCubeDefinition((prev: any) => ({
      ...prev,
      schemaName: catalog,
      tableName,
      cubeName: prev.cubeName || displayName + " Analysis",
    }));
    
    // Analyze the selected table
    await analyzeSelectedTable(schema || "default", tableName);
  }, [connectionConfig, cubeDefinition, setConnectionConfig, setCubeDefinition, analyzeSelectedTable]);


  return { handleTableSelection };
}


