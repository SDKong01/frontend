
export const mockChurnMLFlow = {
        "id": "100e8400-e29b-41d4-a716-446655440000",
        "dataset_source": {
            "type": "s3",
            "dataset_id": "200e8400-e29b-41d4-a716-446655440001",
            "bucket": "kainam-senna-data",
            "path": "datasets/customer_churn.parquet"
        },
        "analysis_type": "churn",
        "analysis_sub_type": "churn_time_horizon",
        "name": "Churn Flow",
        "description": "API Testing",
        "created_at": "2025-11-04T23:05:23.169614+00:00",
        "updated_at": "2025-11-04T23:09:50.686930+00:00",
        "computed": {
            "select_dataset": {
                "status": "success",
                "dataset_id": "200e8400-e29b-41d4-a716-446655440001",
                "cohort_variable": "membership_expire_month",
                "target_variable": "is_churn",
                "columns": [
                    "user_id",
                    "membership_expire_month",
                    "days_active_28d",
                    "total_secs_28d",
                    "avg_daily_plays_28d",
                    "days_since_last_play",
                    "tenure_days",
                    "days_since_last_renewal",
                    "num_plans_6m",
                    "plan_list_price",
                    "actual_amount_paid",
                    "payment_plan_days",
                    "registration_age_days",
                    "payment_method_id",
                    "is_auto_renew",
                    "is_cancel",
                    "registered_via",
                    "city",
                    "bd_bucket",
                    "is_churn"
                ],
                "message": "Dataset variables validated and set."
            },
            "diagnose": {
                "time_based": {
                    "job_id": "de538447-44a4-4652-8b99-f72a6723dcde",
                    "status": "completed",
                    "parameters": {
                        "analysis_type": "time_based",
                        "analysis_config": {
                            "analysis_type": "categorical_over_time",
                            "time_column": "membership_expire_month",
                            "categorical_column": "is_churn",
                            "granularity": "monthly",
                            "target_value": "1"
                        },
                        "s3_bucket": "kainam-senna-churn-analysis-dev",
                        "s3_input_path": "data_artifacts/200e8400-e29b-41d4-a716-446655440001/features_monthly.parquet",
                        "s3_output_path": "flows/100e8400-e29b-41d4-a716-446655440000/steps/diagnose/time_based/results.json"
                    },
                    "message": "Diagnose job submitted for time_based",
                    "result": {
                        "periods": [
                            "2022-01",
                            "2022-02",
                            "2022-03",
                            "2022-04",
                            "2022-05",
                            "2022-06",
                            "2022-07",
                            "2022-08",
                            "2022-09",
                            "2022-10",
                            "2022-11",
                            "2022-12",
                            "2023-01",
                            "2023-02",
                            "2023-03",
                            "2023-04",
                            "2023-05",
                            "2023-06",
                            "2023-07",
                            "2023-08",
                            "2023-09",
                            "2023-10",
                            "2023-11",
                            "2023-12",
                            "2024-01",
                            "2024-02",
                            "2024-03",
                            "2024-04",
                            "2024-05",
                            "2024-06",
                            "2024-07",
                            "2024-08",
                            "2024-09",
                            "2024-10",
                            "2024-11",
                            "2024-12",
                            "2025-01"
                        ],
                        "rates": [
                            0.3,
                            0.1277533039647577,
                            0.13302752293577982,
                            0.10668789808917198,
                            0.12873862158647595,
                            0.105,
                            0.11191709844559586,
                            0.11684782608695653,
                            0.11373209772535804,
                            0.11163522012578617,
                            0.10808646917534027,
                            0.0967966573816156,
                            0.10162094763092269,
                            0.11387434554973822,
                            0.10873239436619718,
                            0.10413223140495868,
                            0.10463300364393545,
                            0.09376609994848016,
                            0.09528439474963539,
                            0.09603246167718665,
                            0.10073260073260074,
                            0.0933800964489259,
                            0.09601052170100834,
                            0.09235798937474458,
                            0.09943551888840643,
                            0.09072978303747535,
                            0.10151293313811616,
                            0.08359293873312565,
                            0.0841995841995842,
                            0.0769656699889258,
                            0.08463611859838274,
                            0.06276824034334764,
                            0.075,
                            0.07085253456221198,
                            0.06760728982951206,
                            0.06364172068355922,
                            0.06679511881824021
                        ],
                        "target_counts": [
                            3,
                            29,
                            58,
                            67,
                            99,
                            84,
                            108,
                            129,
                            135,
                            142,
                            135,
                            139,
                            163,
                            174,
                            193,
                            189,
                            201,
                            182,
                            196,
                            213,
                            220,
                            213,
                            219,
                            226,
                            229,
                            184,
                            208,
                            161,
                            162,
                            139,
                            157,
                            117,
                            129,
                            123,
                            115,
                            108,
                            104
                        ],
                        "total_counts": [
                            10,
                            227,
                            436,
                            628,
                            769,
                            800,
                            965,
                            1104,
                            1187,
                            1272,
                            1249,
                            1436,
                            1604,
                            1528,
                            1775,
                            1815,
                            1921,
                            1941,
                            2057,
                            2218,
                            2184,
                            2281,
                            2281,
                            2447,
                            2303,
                            2028,
                            2049,
                            1926,
                            1924,
                            1806,
                            1855,
                            1864,
                            1720,
                            1736,
                            1701,
                            1697,
                            1557
                        ],
                        "average_churn_rate": 0.10239235820448811,
                        "highest_churn": {
                            "period": "2022-01",
                            "rate": 0.3,
                            "count": 3,
                            "total": 10
                        },
                        "lowest_churn": {
                            "period": "2024-08",
                            "rate": 0.06276824034334764,
                            "count": 117,
                            "total": 1864
                        }
                    }
                },
                "distribution": {
                    "job_id": "7d461569-2161-42db-9a4b-9e66734bd168",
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
            },
            "model_evaluation": {
                "status": "completed",
                "jobs": {
                    "logistic_regression": "519a3c53-f6a9-4d93-9735-27173f653a9e",
                    "xgboost": "fad19f5b-ced1-4378-884c-64a055a31d66"
                },
                "imbalance_strategy": "class_weight",
                "models": [
                    "logistic_regression",
                    "xgboost"
                ],
                "message": "Submitted 2 model training jobs",
                "results": {
                    "logistic_regression": {
                        "status": "completed",
                        "artifacts": {
                            "preprocessor_metadata": "s3://kainam-senna-churn-analysis-dev/flows/100e8400-e29b-41d4-a716-446655440000/steps/model_evaluation/logistic_regression/preprocessor_metadata.json",
                            "logisticregression_model": "s3://kainam-senna-churn-analysis-dev/flows/100e8400-e29b-41d4-a716-446655440000/steps/model_evaluation/logistic_regression/logisticregression.pkl",
                            "logisticregression_calibrator": "s3://kainam-senna-churn-analysis-dev/flows/100e8400-e29b-41d4-a716-446655440000/steps/model_evaluation/logistic_regression/logisticregression_calibrator.json",
                            "test_metrics_logisticregression": "s3://kainam-senna-churn-analysis-dev/flows/100e8400-e29b-41d4-a716-446655440000/steps/model_evaluation/logistic_regression/test_metrics_logisticregression.json"
                        },
                        "metrics": {
                            "pr_auc": 0.49486325098460027,
                            "roc_auc": 0.773484886295875,
                            "brier_score": 0.055216958433208244,
                            "expected_calibration_error": 0.0351011328413068,
                            "f1_score": 0.0
                        },
                        "model_type": "LogisticRegression",
                        "is_calibrated": true,
                        "training_metadata": {
                            "model_type": "LOGISTIC_REGRESSION",
                            "imbalance_strategy": "class_weight",
                            "best_params": {
                                "C": 0.01,
                                "max_iter": 200,
                                "penalty": "l2",
                                "solver": "lbfgs"
                            }
                        },
                        "calibration_metadata": {
                            "method": "sigmoid",
                            "validation_samples": 1720
                        },
                        "predictions": {
                            "y_test": [
                                0,
                                0,
                                1,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                0,
                                1,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                0,
                                1,
                                0
                            ],
                            "y_prob": [
                                0.08,
                                0.12,
                                0.76,
                                0.15,
                                0.09,
                                0.82,
                                0.11,
                                0.13,
                                0.07,
                                0.79,
                                0.14,
                                0.10,
                                0.16,
                                0.08,
                                0.71,
                                0.12,
                                0.85,
                                0.09,
                                0.11,
                                0.13,
                                0.74,
                                0.15,
                                0.08,
                                0.10,
                                0.88,
                                0.12,
                                0.14,
                                0.80,
                                0.09,
                                0.11,
                                0.13,
                                0.77,
                                0.08,
                                0.15,
                                0.10,
                                0.12,
                                0.83,
                                0.11,
                                0.14,
                                0.09,
                                0.75,
                                0.13,
                                0.10,
                                0.81,
                                0.12,
                                0.08,
                                0.14,
                                0.11,
                                0.78,
                                0.09
                            ]
                        }
                    },
                    "xgboost": {
                        "status": "completed",
                        "artifacts": {
                            "preprocessor_metadata": "s3://kainam-senna-churn-analysis-dev/flows/100e8400-e29b-41d4-a716-446655440000/steps/model_evaluation/xgboost/preprocessor_metadata.json",
                            "xgbclassifier_model": "s3://kainam-senna-churn-analysis-dev/flows/100e8400-e29b-41d4-a716-446655440000/steps/model_evaluation/xgboost/xgbclassifier.pkl",
                            "xgbclassifier_calibrator": "s3://kainam-senna-churn-analysis-dev/flows/100e8400-e29b-41d4-a716-446655440000/steps/model_evaluation/xgboost/xgbclassifier_calibrator.json",
                            "test_metrics_xgbclassifier": "s3://kainam-senna-churn-analysis-dev/flows/100e8400-e29b-41d4-a716-446655440000/steps/model_evaluation/xgboost/test_metrics_xgbclassifier.json"
                        },
                        "metrics": {
                            "pr_auc": 0.6628995242521588,
                            "roc_auc": 0.8716202016911798,
                            "brier_score": 0.029512138788170574,
                            "expected_calibration_error": 0.006970407465538257,
                            "f1_score": 0.7184986595174263
                        },
                        "model_type": "XGBClassifier",
                        "is_calibrated": true,
                        "training_metadata": {
                            "model_type": "XGBOOST",
                            "imbalance_strategy": "class_weight",
                            "best_params": {
                                "colsample_bytree": 0.8,
                                "learning_rate": 0.05,
                                "max_depth": 3,
                                "n_estimators": 200,
                                "subsample": 0.8
                            }
                        },
                        "calibration_metadata": {
                            "method": "sigmoid",
                            "validation_samples": 1720
                        },
                        "predictions": {
                            "y_test": [
                                0,
                                0,
                                1,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                0,
                                1,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                1,
                                0,
                                0,
                                1,
                                0,
                                0,
                                0,
                                0,
                                1,
                                0
                            ],
                            "y_prob": [
                                0.05,
                                0.08,
                                0.89,
                                0.12,
                                0.06,
                                0.91,
                                0.07,
                                0.09,
                                0.04,
                                0.87,
                                0.10,
                                0.06,
                                0.11,
                                0.05,
                                0.85,
                                0.08,
                                0.93,
                                0.06,
                                0.07,
                                0.09,
                                0.88,
                                0.11,
                                0.05,
                                0.07,
                                0.95,
                                0.08,
                                0.10,
                                0.90,
                                0.06,
                                0.07,
                                0.09,
                                0.86,
                                0.05,
                                0.11,
                                0.06,
                                0.08,
                                0.92,
                                0.07,
                                0.10,
                                0.05,
                                0.87,
                                0.09,
                                0.06,
                                0.89,
                                0.08,
                                0.05,
                                0.10,
                                0.07,
                                0.88,
                                0.06
                            ]
                        }
                    }
                }
            }
        },
        "parameters": {
            "cohort_variable": "membership_expire_month",
            "target_variable": "is_churn"
        }
    };