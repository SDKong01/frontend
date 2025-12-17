import { createMockUtilities, type MockRegistry } from "@/utilities/mock_tool";
import { mockChurnMLFlow } from "./mock_churn";


const mlFlowMocks: MockRegistry = {
    'patchMLFlow:100e8400-e29b-41d4-a716-446655440000:{"computed":{"diagnose":{}}}': mockChurnMLFlow,
    "getMLFlowById:100e8400-e29b-41d4-a716-446655440000": mockChurnMLFlow,
    'patchMLFlow:100e8400-e29b-41d4-a716-446655440000:{"computed":{"select_dataset":{"columns":["user_id","membership_expire_month","days_active_28d","total_secs_28d","avg_daily_plays_28d","days_since_last_play","tenure_days","days_since_last_renewal","num_plans_6m","plan_list_price","actual_amount_paid","payment_plan_days","registration_age_days","payment_method_id","is_auto_renew","is_cancel","registered_via","city","bd_bucket","is_churn"],"cohort_variable":"membership_expire_month","target_variable":"is_churn"}}}': mockChurnMLFlow,
    'patchMLFlow:100e8400-e29b-41d4-a716-446655440000:{"computed":{"diagnose":{"analysis_type":"distribution","analysis_config":{"analysis_type":"univariate_numerical","column":"days_active_28d","bins":5}}}}': {
        "computed": {
            "diagnose": {
                "distribution": {
                    "job_id": "9ea3aa70-df9b-4c74-a6f4-3b5d70c5a096",
                    "status": "completed",
                    "parameters": {
                        "analysis_type": "distribution",
                        "analysis_config": {
                            "analysis_type": "univariate_numerical",
                            "column": "days_active_28d",
                            "bins": 5
                        },
                        "s3_bucket": "kainam-senna-churn-analysis-dev",
                        "s3_input_path": "data_artifacts/200e8400-e29b-41d4-a716-446655440001/features_monthly.parquet",
                        "s3_output_path": "flows/100e8400-e29b-41d4-a716-446655440000/steps/diagnose/distribution/results.json"
                    },
                    "message": "Diagnose job submitted for distribution",
                    "result": {
                        "counts": [
                            28362,
                            19198,
                            8478,
                            2096,
                            167
                        ],
                        "bin_edges": [
                            0.0,
                            5.0,
                            10.0,
                            15.0,
                            20.0,
                            25.0
                        ],
                        "bin_centers": [
                            2.5,
                            7.5,
                            12.5,
                            17.5,
                            22.5
                        ],
                        "total_count": 58301,
                        "bins_used": 5
                    }
                }
            }
        }
    },
    'patchMLFlow:100e8400-e29b-41d4-a716-446655440000:{"computed":{"diagnose":{"analysis_type":"distribution","analysis_config":{"analysis_type":"univariate_categorical","column":"is_churn"}}}}': {
        "computed": {
            "diagnose": {
                "distribution": {
                    "job_id": "fde25ea6-b9f5-4a20-81c4-eb65feaee158",
                    "status": "completed",
                    "parameters": {
                        "analysis_type": "distribution",
                        "analysis_config": {
                            "analysis_type": "univariate_categorical",
                            "column": "bd_bucket"
                        },
                        "s3_bucket": "kainam-senna-churn-analysis-dev",
                        "s3_input_path": "data_artifacts/200e8400-e29b-41d4-a716-446655440001/features_monthly.parquet",
                        "s3_output_path": "flows/100e8400-e29b-41d4-a716-446655440000/steps/diagnose/distribution/results.json"
                    },
                    "message": "Diagnose job submitted for distribution",
                    "result": {
                        "categories": [
                            "46–60",
                            "31–45",
                            ">60",
                            "18–30",
                            "unknown",
                            "<18"
                        ],
                        "counts": [
                            13562,
                            13331,
                            13030,
                            10280,
                            5668,
                            2430
                        ],
                        "total_count": 58301
                    }
                }
            }
        }
    },
    'patchMLFlow:100e8400-e29b-41d4-a716-446655440000:{"computed":{"diagnose":{"analysis_type":"distribution","analysis_config":{"analysis_type":"bivariate_numerical","x_column":"days_active_28d","y_column":"total_secs_28d","x_bins":5,"y_bins":5,"churn_column":"is_churn"}}}}': {
        "computed": {
            "diagnose": {
                "distribution": {
                    "job_id": "c6a3deb0-0aa0-476c-b5d4-9d9359caa6ff",
                    "status": "completed",
                    "parameters": {
                        "analysis_type": "distribution",
                        "analysis_config": {
                            "analysis_type": "bivariate_numerical",
                            "x_column": "days_active_28d",
                            "y_column": "total_secs_28d",
                            "x_bins": 5,
                            "y_bins": 5,
                            "churn_column": "is_churn"
                        },
                        "s3_bucket": "kainam-senna-churn-analysis-dev",
                        "s3_input_path": "data_artifacts/200e8400-e29b-41d4-a716-446655440001/features_monthly.parquet",
                        "s3_output_path": "flows/100e8400-e29b-41d4-a716-446655440000/steps/diagnose/distribution/results.json"
                    },
                    "message": "Diagnose job submitted for distribution",
                    "result": {
                        "counts": [
                            [
                                28348.0,
                                13.0,
                                1.0,
                                0.0,
                                0.0
                            ],
                            [
                                19167.0,
                                26.0,
                                2.0,
                                2.0,
                                1.0
                            ],
                            [
                                8446.0,
                                29.0,
                                1.0,
                                2.0,
                                0.0
                            ],
                            [
                                2079.0,
                                16.0,
                                1.0,
                                0.0,
                                0.0
                            ],
                            [
                                163.0,
                                4.0,
                                0.0,
                                0.0,
                                0.0
                            ]
                        ],
                        "x_bin_edges": [
                            0.0,
                            5.0,
                            10.0,
                            15.0,
                            20.0,
                            25.0
                        ],
                        "y_bin_edges": [
                            0.0,
                            344074.2769826004,
                            688148.5539652008,
                            1032222.8309478012,
                            1376297.1079304016,
                            1720371.384913002
                        ],
                        "total_count": 58301,
                        "churner_counts": [
                            [
                                3345.0,
                                1.0,
                                0.0,
                                0.0,
                                0.0
                            ],
                            [
                                1381.0,
                                0.0,
                                0.0,
                                1.0,
                                0.0
                            ],
                            [
                                577.0,
                                1.0,
                                0.0,
                                0.0,
                                0.0
                            ],
                            [
                                139.0,
                                1.0,
                                0.0,
                                0.0,
                                0.0
                            ],
                            [
                                7.0,
                                0.0,
                                0.0,
                                0.0,
                                0.0
                            ]
                        ],
                        "churn_rate": [
                            [
                                "11.8%",
                                "7.7%",
                                "0.0%",
                                "0.0%",
                                "0.0%"
                            ],
                            [
                                "7.2%",
                                "0.0%",
                                "0.0%",
                                "50.0%",
                                "0.0%"
                            ],
                            [
                                "6.8%",
                                "3.4%",
                                "0.0%",
                                "0.0%",
                                "0.0%"
                            ],
                            [
                                "6.7%",
                                "6.2%",
                                "0.0%",
                                "0.0%",
                                "0.0%"
                            ],
                            [
                                "4.3%",
                                "0.0%",
                                "0.0%",
                                "0.0%",
                                "0.0%"
                            ]
                        ]
                    }
                }
            }
        }
    },
    'patchMLFlow:100e8400-e29b-41d4-a716-446655440000:{"computed":{"diagnose":{"analysis_type":"distribution","analysis_config":{"analysis_type":"bivariate_categorical","row_column":"registered_via","col_column":"is_churn","churn_column":"is_churn"}}}}': {
        "computed": {
            "diagnose": {
                "distribution": {
                    "job_id": "2d7fe662-1395-409e-883d-e084ed088e22",
                    "status": "completed",
                    "parameters": {
                        "analysis_type": "distribution",
                        "analysis_config": {
                            "analysis_type": "bivariate_categorical",
                            "row_column": "registered_via",
                            "col_column": "is_churn",
                            "churn_column": "is_churn"
                        },
                        "s3_bucket": "kainam-senna-churn-analysis-dev",
                        "s3_input_path": "data_artifacts/200e8400-e29b-41d4-a716-446655440001/features_monthly.parquet",
                        "s3_output_path": "flows/100e8400-e29b-41d4-a716-446655440000/steps/diagnose/distribution/results.json"
                    },
                    "message": "Diagnose job submitted for distribution",
                    "result": {
                        "rows": [
                            "app",
                            "ios",
                            "other",
                            "partner_portal",
                            "web"
                        ],
                        "columns": [
                            0,
                            1
                        ],
                        "counts": [
                            [
                                16375,
                                1696
                            ],
                            [
                                10209,
                                1073
                            ],
                            [
                                5276,
                                514
                            ],
                            [
                                5356,
                                528
                            ],
                            [
                                15632,
                                1642
                            ]
                        ],
                        "churner_counts": [
                            [
                                0,
                                1696
                            ],
                            [
                                0,
                                1073
                            ],
                            [
                                0,
                                514
                            ],
                            [
                                0,
                                528
                            ],
                            [
                                0,
                                1642
                            ]
                        ],
                        "churn_rate": [
                            [
                                "0.0%",
                                "100.0%"
                            ],
                            [
                                "0.0%",
                                "100.0%"
                            ],
                            [
                                "0.0%",
                                "100.0%"
                            ],
                            [
                                "0.0%",
                                "100.0%"
                            ],
                            [
                                "0.0%",
                                "100.0%"
                            ]
                        ],
                        "margins": false
                    }
                }
            }
        }
    },
}

export const { findMock, registerMock, listAvailableMocks } = createMockUtilities(mlFlowMocks);
export { generateSignature } from "@/utilities/mock_tool";