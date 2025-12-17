import { createMockUtilities, type MockRegistry } from "@/utilities/mock_tool";

const forcastChartDataMocks: MockRegistry = {
"fetchChartData:clickhouse:kimball:apac_senna": [
   {
    "charts": {
        "original_data": [
            {
                "Calendar Date": "2022-08",
                "sales_revenue (USA · SUV)": 6751027.960000001
            },
            {
                "Calendar Date": "2022-09",
                "sales_revenue (USA · SUV)": 6458875.1899999995
            },
            {
                "Calendar Date": "2022-10",
                "sales_revenue (USA · SUV)": 5259941.170000001
            },
            {
                "Calendar Date": "2022-11",
                "sales_revenue (USA · SUV)": 5918603.050000001
            },
            {
                "Calendar Date": "2022-12",
                "sales_revenue (USA · SUV)": 8707495.879999999
            },
            {
                "Calendar Date": "2023-01",
                "sales_revenue (USA · SUV)": 7178083.0600000005
            },
            {
                "Calendar Date": "2023-02",
                "sales_revenue (USA · SUV)": 6071551.109999999
            },
            {
                "Calendar Date": "2023-03",
                "sales_revenue (USA · SUV)": 6644730.86
            },
            {
                "Calendar Date": "2023-04",
                "sales_revenue (USA · SUV)": 4205043.32
            },
            {
                "Calendar Date": "2023-05",
                "sales_revenue (USA · SUV)": 6194789.109999999
            },
            {
                "Calendar Date": "2023-06",
                "sales_revenue (USA · SUV)": 5284593.77
            },
            {
                "Calendar Date": "2023-07",
                "sales_revenue (USA · SUV)": 6274934.659999999
            },
            {
                "Calendar Date": "2023-08",
                "sales_revenue (USA · SUV)": 5086261.579999999
            },
            {
                "Calendar Date": "2023-09",
                "sales_revenue (USA · SUV)": 5319214.18
            },
            {
                "Calendar Date": "2023-10",
                "sales_revenue (USA · SUV)": 5707863.850000001
            },
            {
                "Calendar Date": "2023-11",
                "sales_revenue (USA · SUV)": 5047448.379999999
            },
            {
                "Calendar Date": "2023-12",
                "sales_revenue (USA · SUV)": 3851763.6999999997
            },
            {
                "Calendar Date": "2024-01",
                "sales_revenue (USA · SUV)": 3601520.37
            }
        ],
        "autoregX": [
            {
                "Calendar Date": "2024-01",
                "sales_revenue (USA · SUV)": 3601520.37
            },
            {
                "Calendar Date": "2024-02",
                "sales_revenue (USA · SUV)": 4844113.214781791
            },
            {
                "Calendar Date": "2024-03",
                "sales_revenue (USA · SUV)": 5518436.61213774
            },
            {
                "Calendar Date": "2024-04",
                "sales_revenue (USA · SUV)": 5447723.569596587
            },
            {
                "Calendar Date": "2024-05",
                "sales_revenue (USA · SUV)": 5460636.097921683
            },
            {
                "Calendar Date": "2024-06",
                "sales_revenue (USA · SUV)": 5702386.063843214
            },
            {
                "Calendar Date": "2024-07",
                "sales_revenue (USA · SUV)": 4800903.1285803
            }
        ]
    },
    "features": [
        "Currency Conversions: US Dollar Exchange Rate: Average of Daily Rates: National Currency: USD for Russia___lag___11",
        "Global price of Soybeans Oil___lag___3"
    ]
}
],
 "__DEFAULT__": {
        message: "Mock chart data not found for this signature",
        data: []
    }
    
}

export const { findMock, registerMock, listAvailableMocks } = createMockUtilities(forcastChartDataMocks);
export { generateSignature } from "@/utilities/mock_tool";