import { createMockUtilities, type MockRegistry } from "@/utilities/mock_tool";


const mocks: MockRegistry = {
    // fetchAnalysisTypes mock
    "fetchAnalysisTypes": [
    {
        "type": "time_series",
        "name": "Time Series Analysis",
        "description": "This technique examines data points collected over time to identify patterns, trends, and seasonality. It helps forecast future events, such as sales trend or stock prices.",
        "is_active": true,
        "sub_types": []
    },
    {
        "type": "churn",
        "name": "Churn Analysis",
        "description": "This technique predicts the likelihood of customers leaving a service or product. It helps identify at-risk customers and develop retention strategies.",
        "is_active": true,
        "sub_types": []
    },
    {
        "type": "regression",
        "name": "Regression Analysis",
        "description": "This technique establishes relationships between variables by fitting a line or curve to the data. It helps predict future values and understand the impact of different factors.",
        "is_active": false,
        "sub_types": []
    },
    {
        "type": "classification",
        "name": "Classification Analysis",
        "description": "This technique categorizes data points into predefined classes. It is used in applications like spam filtering, customer segmentation, and image recognition.",
        "is_active": false,
        "sub_types": []
    },
    {
        "type": "segmentation",
        "name": "Segmentation Analysis",
        "description": "Uncovers groups with similar traits. Enables targeted marketing & personalized recommendations.",
        "is_active": false,
        "sub_types": []
    }
],

    "fetchFirstStepsByAnalysisType:time_series": [
        {
            name: "Analysis Type",
            componentKey: "analysis-type",
            status: "current" as const,
            step: 0,
            icon: <span className="text-gray-400"> 1 </span>,
                description: "This step defines the goal of your analysis. Are you trying to predict future trends, group similar customers, or understand relationships between variables?",
            substeps: [
                {
                    name: "Select Analysis Type",
                    componentKey: "analysis-type",
                    step: 0,
                }
            ]
        },
        {
            name: "Dataset",
            componentKey: "dataset-selection",
            status: "pending" as const,
            step: 1,
            icon: <span className="text-gray-400"> 2 </span>,
                substeps: [
                {
                    name: "Select Dataset",
                    componentKey: "dataset-selection",
                    step: 0,
                },
                {
                    name: "Series Configuration",
                    componentKey: "series-configuration",
                    step: 1,
                },
                {
                    name: "Transform Data",
                    componentKey: "transform-data",
                    step: 2,
                }
            ]
        }
    ],
};

export const { findMock, registerMock, listAvailableMocks } = createMockUtilities(mocks);
export { generateSignature } from "@/utilities/mock_tool";
