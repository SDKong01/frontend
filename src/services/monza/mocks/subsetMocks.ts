import { createMockUtilities, type MockRegistry } from "@/utilities/mock_tool";

export const subsetMocks: MockRegistry = {
    "fetchSubsets:kimball:_senna": [
        {
            "total_count": null,
            "page": 1,
            "page_size": 10,
            "pages": null,
            "next_page": null,
            "previous_page": null,
            "data": [
                {
                    "name": "apac",
                    "physical_name": "apac_senna",
                    "description": "Dataset created from daily_vehicles_sales_k on 10/27/2025, 4:38:43 PM filtered by region",
                    "created_at": "2025-10-27T19:38:59.904000",
                    "updated_at": "2025-10-27T19:38:59.904000",
                    "owner": null,
                    "tags": null,
                    "logo_url": null
                }
            ],
            "bff": null
        },
    ],
    "fetchSubsets": {
        "total_count": null,
        "page": 1,
        "page_size": 10,
        "pages": null,
        "next_page": null,
        "previous_page": null,
        "data": [
            {
                "name": "apac",
                "physical_name": "apac_senna",
                "description": "Dataset created from daily_vehicles_sales_k on 10/27/2025, 4:38:43 PM filtered by region",
                "created_at": "2025-10-27T19:38:59.904000",
                "updated_at": "2025-10-27T19:38:59.904000",
                "owner": null,
                "tags": null,
                "logo_url": null
            }
        ],
        "bff": null
    },
    "fetchSubsets:kimball:_monthly_exog": {
        "total_count": null,
        "page": 1,
        "page_size": 10,
        "pages": null,
        "next_page": null,
        "previous_page": null,
        "data": [
            {
                "name": "FRED",
                "physical_name": "fred_montly_exog",
                "description": "fred",
                "created_at": "2025-10-27T19:38:59.904000",
                "updated_at": "2025-10-27T19:38:59.904000",
                "owner": null,
                "tags": null,
                "logo_url": "/icons/datasets/fred.svg"
            }
        ],
        "bff": null
    }

}

export const { findMock, registerMock, listAvailableMocks } = createMockUtilities(subsetMocks);
export { generateSignature } from "@/utilities/mock_tool";