import { useState, useCallback } from "react";
import { MonzaCubeDefinition, CubeDeploymentOptions, MonzaCatalogResponse, CubeValidationResult } from "@/types/monza/monza";

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface UseMonzaApiState {
  loading: boolean;
  error: string | null;
}

interface CubeValidationResponse {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  summary: {
    dimensionCount: number;
    measureCount: number;
    totalLevels: number;
  };
}

interface GenerateXmlResponse {
  xml: string;
  validation: CubeValidationResult;
  metadata: {
    cubeName: string;
    tableName: string;
    dimensionCount: number;
    measureCount: number;
    xmlSize: number;
    generatedAt: string;
  };
}

interface DeployCubeResponse {
  catalogId: string;
  xmlUrl: string;
  cubeName: string;
}

// Mock data for demonstration
const MOCK_CATALOGS = [
  {
    id: "financial-cube-001",
    name: "Financial Performance Cube",
    description: "Comprehensive financial analysis with P&L, Balance Sheet, and Cash Flow data",
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-15T10:30:00Z",
    active: true,
    datasourceId: "demo-datasource-001",
    dimensions: [
      { name: "Account", displayName: "Chart of Accounts", type: "standard" },
      { name: "Period", displayName: "Time Period", type: "time" },
      { name: "Entity", displayName: "Legal Entity", type: "standard" },
      { name: "Scenario", displayName: "Budget Scenario", type: "standard" },
      { name: "Currency", displayName: "Currency", type: "standard" },
      { name: "Product", displayName: "Product Line", type: "standard" },
    ],
    measures: [
      { name: "Actual", displayName: "Actual Amount", aggregationType: "sum", formatString: "#,##0.00", dataType: "number" },
      { name: "Budget", displayName: "Budget Amount", aggregationType: "sum", formatString: "#,##0.00", dataType: "number" },
      { name: "Forecast", displayName: "Forecast Amount", aggregationType: "sum", formatString: "#,##0.00", dataType: "number" },
      { name: "PriorYear", displayName: "Prior Year Actual", aggregationType: "sum", formatString: "#,##0.00", dataType: "number" },
      { name: "Units", displayName: "Unit Count", aggregationType: "sum", formatString: "#,##0", dataType: "number" },
      { name: "Rate", displayName: "Rate %", aggregationType: "avg", formatString: "0.00%", dataType: "number" },
    ],
  },
  {
    id: "sales-cube-002",
    name: "Sales Analytics Cube",
    description: "Sales performance tracking across regions, products, and sales teams",
    createdAt: "2024-01-20T14:15:00Z",
    updatedAt: "2024-01-20T14:15:00Z",
    active: true,
    datasourceId: "demo-datasource-002",
    dimensions: [
      { name: "Region", displayName: "Sales Region", type: "standard" },
      { name: "Product", displayName: "Product Category", type: "standard" },
      { name: "Salesperson", displayName: "Sales Representative", type: "standard" },
      { name: "Customer", displayName: "Customer Segment", type: "standard" },
      { name: "Date", displayName: "Transaction Date", type: "time" },
    ],
    measures: [
      { name: "Revenue", displayName: "Sales Revenue", aggregationType: "sum", formatString: "$#,##0.00", dataType: "number" },
      { name: "Quantity", displayName: "Units Sold", aggregationType: "sum", formatString: "#,##0", dataType: "number" },
      { name: "Profit", displayName: "Gross Profit", aggregationType: "sum", formatString: "$#,##0.00", dataType: "number" },
      { name: "Commission", displayName: "Sales Commission", aggregationType: "sum", formatString: "$#,##0.00", dataType: "number" },
    ],
  },
  {
    id: "hr-cube-003",
    name: "Human Resources Cube",
    description: "Employee analytics including headcount, compensation, and performance metrics",
    createdAt: "2024-01-25T09:45:00Z",
    updatedAt: "2024-01-25T09:45:00Z",
    active: true,
    datasourceId: "demo-datasource-003",
    dimensions: [
      { name: "Department", displayName: "Department", type: "standard" },
      { name: "JobLevel", displayName: "Job Level", type: "standard" },
      { name: "Location", displayName: "Office Location", type: "standard" },
      { name: "Tenure", displayName: "Years of Service", type: "standard" },
      { name: "Period", displayName: "Period", type: "time" },
    ],
    measures: [
      { name: "Headcount", displayName: "Employee Count", aggregationType: "sum", formatString: "#,##0", dataType: "number" },
      { name: "Salary", displayName: "Total Salary", aggregationType: "sum", formatString: "$#,##0", dataType: "number" },
      { name: "Benefits", displayName: "Benefits Cost", aggregationType: "sum", formatString: "$#,##0", dataType: "number" },
      { name: "Rating", displayName: "Performance Rating", aggregationType: "avg", formatString: "0.0", dataType: "number" },
    ],
  },
];

export function useMonzaApi() {
  const [state, setState] = useState<UseMonzaApiState>({
    loading: false,
    error: null,
  });

  const [useMockData] = useState(true); // Enable mock data by default

  const handleApiCall = useCallback(async <T>(apiCall: () => Promise<Response>): Promise<T | null> => {
    setState({ loading: true, error: null });

    try {
      const response = await apiCall();
      const data: ApiResponse<T> = await response.json();

      if (!data.success) {
        setState({ loading: false, error: data.error || "Unknown error occurred" });
        return null;
      }

      setState({ loading: false, error: null });
      return data.data || null;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Network error occurred";
      setState({ loading: false, error: errorMessage });
      return null;
    }
  }, []);

  const deployCube = useCallback(
    async (cubeDefinition: MonzaCubeDefinition, options?: CubeDeploymentOptions): Promise<DeployCubeResponse | null> => {
      return handleApiCall<DeployCubeResponse>(() =>
        fetch("/api/monza/deploy-cube", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cubeDefinition, options }),
        })
      );
    },
    [handleApiCall]
  );

  const validateCube = useCallback(
    async (cubeDefinition: MonzaCubeDefinition): Promise<CubeValidationResponse | null> => {
      return handleApiCall<CubeValidationResponse>(() =>
        fetch("/api/monza/validate-cube", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cubeDefinition),
        })
      );
    },
    [handleApiCall]
  );

  const generateXml = useCallback(
    async (cubeDefinition: MonzaCubeDefinition): Promise<GenerateXmlResponse | null> => {
      return handleApiCall<GenerateXmlResponse>(() =>
        fetch("/api/monza/generate-xml", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cubeDefinition),
        })
      );
    },
    [handleApiCall]
  );

  const listCatalogs = useCallback(async (): Promise<MonzaCatalogResponse[] | null> => {
    if (useMockData) {
      // Return mock data directly
      setState({ loading: true, error: null });

      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      setState({ loading: false, error: null });
      return MOCK_CATALOGS as MonzaCatalogResponse[];
    }

    // Try real API first, fallback to mock data on error
    try {
      const result = await handleApiCall<MonzaCatalogResponse[]>(() => fetch("/api/monza/catalogs"));
      return result;
    } catch (error) {
      console.warn("Real API failed, using mock data:", error);
      setState({ loading: false, error: null });
      return MOCK_CATALOGS as MonzaCatalogResponse[];
    }
  }, [handleApiCall, useMockData]);

  const deleteCatalog = useCallback(
    async (catalogId: string): Promise<boolean> => {
      const result = await handleApiCall<void>(() =>
        fetch(`/api/monza/catalogs/${catalogId}`, {
          method: "DELETE",
        })
      );
      return result !== null;
    },
    [handleApiCall]
  );

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return {
    // State
    loading: state.loading,
    error: state.error,

    // Actions
    deployCube,
    validateCube,
    generateXml,
    listCatalogs,
    deleteCatalog,
    clearError,
  };
}

// Helper hook for cube templates
export function useCubeTemplates() {
  const getVehicleSalesTemplate = useCallback(
    (): MonzaCubeDefinition => ({
      name: "Vehicle Sales",
      tableName: "daily_vehicle_sales_obt",
      dimensions: [
        {
          name: "Date",
          hierarchy: {
            name: "Date",
            hasAll: true,
            allMemberName: "All Dates",
            levels: [
              { name: "Year", column: "calendar_year", uniqueMembers: true },
              { name: "Quarter", column: "calendar_qtr_name", uniqueMembers: false },
              { name: "Month", column: "calendar_month_name", uniqueMembers: false },
              { name: "Week", column: "calendar_week_name", uniqueMembers: false },
              { name: "Day", column: "calendar_day_name", uniqueMembers: false },
            ],
          },
        },
        {
          name: "Dealer",
          hierarchy: {
            name: "Dealer",
            hasAll: true,
            allMemberName: "All Dealers",
            levels: [
              { name: "Region", column: "region", uniqueMembers: true },
              { name: "District", column: "district", uniqueMembers: true },
              { name: "Country", column: "country_name", uniqueMembers: true },
              { name: "City", column: "city_name", uniqueMembers: true },
              { name: "Name", column: "dealer_name", uniqueMembers: true },
            ],
          },
        },
        {
          name: "Vehicle",
          hierarchy: {
            name: "Vehicle",
            hasAll: true,
            allMemberName: "All Vehicles",
            levels: [
              { name: "Class", column: "vehicle_class", uniqueMembers: true },
              { name: "Type", column: "vehicle_type", uniqueMembers: true },
              { name: "Model", column: "vehicle_model", uniqueMembers: true },
            ],
          },
        },
      ],
      measures: [
        {
          name: "Sales Revenue",
          column: "sales_revenue",
          aggregator: "sum",
          formatString: "#,###.00",
        },
        {
          name: "Average Sales Revenue",
          column: "sales_revenue",
          aggregator: "avg",
          formatString: "%%%.00",
        },
        {
          name: "Row Count",
          column: "calendar_year",
          aggregator: "count",
          formatString: "#,###",
        },
      ],
    }),
    []
  );

  const getBasicTemplate = useCallback(
    (): MonzaCubeDefinition => ({
      name: "New Cube",
      tableName: "your_table_name",
      dimensions: [
        {
          name: "Date",
          hierarchy: {
            name: "Date",
            hasAll: true,
            allMemberName: "All Dates",
            levels: [
              { name: "Year", column: "year_column", uniqueMembers: true },
              { name: "Month", column: "month_column", uniqueMembers: false },
              { name: "Day", column: "day_column", uniqueMembers: false },
            ],
          },
        },
      ],
      measures: [
        {
          name: "Total Amount",
          column: "amount_column",
          aggregator: "sum",
          formatString: "#,###.00",
        },
        {
          name: "Count",
          column: "id_column",
          aggregator: "count",
          formatString: "#,###",
        },
      ],
    }),
    []
  );

  return {
    getVehicleSalesTemplate,
    getBasicTemplate,
  };
}
