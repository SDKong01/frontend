import { DatabaseColumnsResponse, DatabaseTablesResponse } from "@/types/monza/monza";
import { get } from "@/utilities/apis";
import { baseDatabaseUrl } from "./urls";

export const fetchDatabaseTables = async (
  schemaName?: string
): Promise<DatabaseTablesResponse> => {
  try {
    const schema = schemaName && schemaName.trim() !== "" ? schemaName : process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    const response = await get<DatabaseTablesResponse>(
      `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseDatabaseUrl}/${schema}`, {}, "monza"
    );

    return response.data;
  } catch (error) {
    throw new Error(
      `Failed to fetch tables for schema "${schemaName ?? "default"}": ${error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

// Fetch columns for a specific table
export const fetchTableColumns = async (schemaName: string, tableName: string): Promise<DatabaseColumnsResponse> => {
  try {
    const schema = schemaName && schemaName.trim() !== "" ? schemaName : process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    if (!schema || !tableName) {
      throw new Error("Both schemaName and tableName are required.");
    }

    const response = await get<DatabaseColumnsResponse>(
      `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseDatabaseUrl}/${schema}/${tableName}/columns`,
      {},
      "monza"
    );

    return response.data;
  } catch (error) {
    throw new Error(
      `Failed to fetch columns for table "${schemaName}.${tableName}": ${error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

interface DiscoverTargetsResponse {
  target_columns: string[];
  date_column: string;
}

export const discoverTargets = async (schemaName: string, tableName: string): Promise<DiscoverTargetsResponse> => {
  try {
    const schema = schemaName && schemaName.trim() !== "" ? schemaName : process.env.NEXT_PUBLIC_DEFAULT_SCHEMA || "default";
    if (!schema || !tableName) {
      throw new Error("Both schemaName and tableName are required.");
    }

    const response = await get<DatabaseColumnsResponse>(
      `${process.env.NEXT_PUBLIC_MONZA_API_URL}/${baseDatabaseUrl}/${schema}/${tableName}/columns`,
      {},
      "monza"
    );

    const colsData = response.data;

    const result: DiscoverTargetsResponse = {
      target_columns: colsData.columns.filter(col => col.data_type === 'Float64').map(col => col.column_name),
      date_column: colsData.columns.filter(col => col.data_type === 'String').map(col => col.column_name)[0] || ""
    };
    return result;

  } catch (error) {
    throw new Error(
      `Failed to fetch columns for table "${schemaName}.${tableName}": ${error instanceof Error ? error.message : String(error)
      }`
    );
  }
};