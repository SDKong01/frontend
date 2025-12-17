import { createMockUtilities, type MockRegistry } from "@/utilities/mock_tool";

const datasetTableMocks: MockRegistry = {
    'fetchDatabaseTables': {
        "status": "success",
        "schema": "kimball",
        "tables_found": 2,
        "tables": [
            "daily_vehicles_sales_k",
            "dealer_sales_k_k"
        ],
        "query": "SELECT name as table_name\n        FROM system.tables \n        WHERE database = 'kimball' \n        AND name LIKE '%_k%'\n        ORDER BY name"
    },
    'fetchTableColumns:kimball:daily_vehicles_sales_k': {
        "status": "success",
        "schema": "kimball",
        "table": "apac_senna",
        "columns_found": 2,
        "columns": [
            {
                "column_name": "sales_revenue (APAC)",
                "data_type": "Float64"
            },
            {
                "column_name": "calendar_year_month",
                "data_type": "String"
            }
        ]
    },
    'discoverTargets:kimball:apac_senna': {
        "target_columns": ["sales_revenue (APAC)", ],
        "date_column": "calendar_year_month"
    }
}

export const { findMock, registerMock, listAvailableMocks } = createMockUtilities(datasetTableMocks);
export { generateSignature } from "@/utilities/mock_tool";
