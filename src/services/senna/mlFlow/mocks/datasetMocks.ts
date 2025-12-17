import { createMockUtilities, type MockRegistry } from "@/utilities/mock_tool";

// ============================================
// MOCKS DE DATOS
// ============================================
// 
// CÓMO ESCRIBIR FIRMAS MANUALMENTE:
// 
// 1. Strings y números simples - separar con ":"
//    "fetchData:clickhouse:default:sales_monthly"
// 
// 2. Objetos vacíos - usar "{}"
//    "fetchData:clickhouse:default:sales_monthly:{}"
// 
// 3. Objetos con datos - usar JSON (keys ordenadas alfabéticamente)
//    "fetchData:clickhouse:default:sales:{"limit":10,"offset":0}"
//    ⚠️ IMPORTANTE: Keys DEBEN estar ordenadas alfabéticamente
// 
// 4. null/undefined
//    "fetchData:clickhouse:default:sales:null"
//    "fetchData:clickhouse:default:sales:undefined"
// 
// 5. Arrays
//    "fetchData:clickhouse:default:sales:[1,2,3]"
// 
// TIPS:
// - Para ver la firma exacta, mira la consola: "⚠️ No mock found for: ..."
// - Copia esa firma y agrégala aquí
// - Los objetos deben tener keys en orden alfabético para que coincida
//

export const datasetMocks: MockRegistry = {
    "fetchData:clickhouse:kimball:apac_senna": [
        {
            "sales_revenue (APAC)": 173579158.2373047,
            "calendar_year_month": "2016-06"
        },
        {
            "sales_revenue (APAC)": 181200336.71533203,
            "calendar_year_month": "2016-07"
        },
        {
            "sales_revenue (APAC)": 183598906.34423828,
            "calendar_year_month": "2016-08"
        },
        {
            "sales_revenue (APAC)": 165288645.66967773,
            "calendar_year_month": "2016-09"
        },
        {
            "sales_revenue (APAC)": 168650510.2060547,
            "calendar_year_month": "2016-10"
        },
        {
            "sales_revenue (APAC)": 170641427.7939453,
            "calendar_year_month": "2016-11"
        },
        {
            "sales_revenue (APAC)": 167864043.1435547,
            "calendar_year_month": "2016-12"
        },
        {
            "sales_revenue (APAC)": 167578718.88720703,
            "calendar_year_month": "2017-01"
        },
        {
            "sales_revenue (APAC)": 155890983.109375,
            "calendar_year_month": "2017-02"
        },
        {
            "sales_revenue (APAC)": 170993493.4765625,
            "calendar_year_month": "2017-03"
        },
        {
            "sales_revenue (APAC)": 161085750.77246094,
            "calendar_year_month": "2017-04"
        },
        {
            "sales_revenue (APAC)": 173352150.6591797,
            "calendar_year_month": "2017-05"
        },
        {
            "sales_revenue (APAC)": 162662902.99365234,
            "calendar_year_month": "2017-06"
        },
        {
            "sales_revenue (APAC)": 167921109.97387695,
            "calendar_year_month": "2017-07"
        },
        {
            "sales_revenue (APAC)": 177834263.33203125,
            "calendar_year_month": "2017-08"
        },
        {
            "sales_revenue (APAC)": 161034952.27783203,
            "calendar_year_month": "2017-09"
        },
        {
            "sales_revenue (APAC)": 164446451.5678711,
            "calendar_year_month": "2017-10"
        },
        {
            "sales_revenue (APAC)": 163835676.89404297,
            "calendar_year_month": "2017-11"
        },
        {
            "sales_revenue (APAC)": 165757064.52392578,
            "calendar_year_month": "2017-12"
        },
        {
            "sales_revenue (APAC)": 167337674.34277344,
            "calendar_year_month": "2018-01"
        },
        {
            "sales_revenue (APAC)": 151205677.43945312,
            "calendar_year_month": "2018-02"
        },
        {
            "sales_revenue (APAC)": 167625908.48535156,
            "calendar_year_month": "2018-03"
        },
        {
            "sales_revenue (APAC)": 163157268.34179688,
            "calendar_year_month": "2018-04"
        },
        {
            "sales_revenue (APAC)": 165795750.10583496,
            "calendar_year_month": "2018-05"
        },
        {
            "sales_revenue (APAC)": 162964197.34814453,
            "calendar_year_month": "2018-06"
        },
        {
            "sales_revenue (APAC)": 168995594.6591797,
            "calendar_year_month": "2018-07"
        },
        {
            "sales_revenue (APAC)": 176738702.87158203,
            "calendar_year_month": "2018-08"
        },
        {
            "sales_revenue (APAC)": 163050744.50976562,
            "calendar_year_month": "2018-09"
        },
        {
            "sales_revenue (APAC)": 171277392.61328125,
            "calendar_year_month": "2018-10"
        },
        {
            "sales_revenue (APAC)": 165725416.91748047,
            "calendar_year_month": "2018-11"
        },
        {
            "sales_revenue (APAC)": 172166748.40039062,
            "calendar_year_month": "2018-12"
        },
        {
            "sales_revenue (APAC)": 171260683.98632812,
            "calendar_year_month": "2019-01"
        },
        {
            "sales_revenue (APAC)": 156507460.42138672,
            "calendar_year_month": "2019-02"
        },
        {
            "sales_revenue (APAC)": 173768246.2709961,
            "calendar_year_month": "2019-03"
        },
        {
            "sales_revenue (APAC)": 165070639.73339844,
            "calendar_year_month": "2019-04"
        },
        {
            "sales_revenue (APAC)": 174851844.51733398,
            "calendar_year_month": "2019-05"
        },
        {
            "sales_revenue (APAC)": 161898442.9855957,
            "calendar_year_month": "2019-06"
        },
        {
            "sales_revenue (APAC)": 171604623.05273438,
            "calendar_year_month": "2019-07"
        },
        {
            "sales_revenue (APAC)": 171795371.99951172,
            "calendar_year_month": "2019-08"
        },
        {
            "sales_revenue (APAC)": 167666779.4609375,
            "calendar_year_month": "2019-09"
        },
        {
            "sales_revenue (APAC)": 174753101.48339844,
            "calendar_year_month": "2019-10"
        },
        {
            "sales_revenue (APAC)": 166596834.87646484,
            "calendar_year_month": "2019-11"
        },
        {
            "sales_revenue (APAC)": 170811745.91455078,
            "calendar_year_month": "2019-12"
        },
        {
            "sales_revenue (APAC)": 172253862.7680664,
            "calendar_year_month": "2020-01"
        },
        {
            "sales_revenue (APAC)": 161194705.02197266,
            "calendar_year_month": "2020-02"
        },
        {
            "sales_revenue (APAC)": 179628521.69335938,
            "calendar_year_month": "2020-03"
        },
        {
            "sales_revenue (APAC)": 172552663.5493164,
            "calendar_year_month": "2020-04"
        },
        {
            "sales_revenue (APAC)": 170786868.27246094,
            "calendar_year_month": "2020-05"
        },
        {
            "sales_revenue (APAC)": 169826081.93115234,
            "calendar_year_month": "2020-06"
        },
        {
            "sales_revenue (APAC)": 171772028.18151855,
            "calendar_year_month": "2020-07"
        },
        {
            "sales_revenue (APAC)": 169004131.8618164,
            "calendar_year_month": "2020-08"
        },
        {
            "sales_revenue (APAC)": 164006129.36914062,
            "calendar_year_month": "2020-09"
        },
        {
            "sales_revenue (APAC)": 174877098.12890625,
            "calendar_year_month": "2020-10"
        },
        {
            "sales_revenue (APAC)": 165816586.31152344,
            "calendar_year_month": "2020-11"
        },
        {
            "sales_revenue (APAC)": 175780021.66552734,
            "calendar_year_month": "2020-12"
        },
        {
            "sales_revenue (APAC)": 171082437.93408203,
            "calendar_year_month": "2021-01"
        },
        {
            "sales_revenue (APAC)": 160484693.0522461,
            "calendar_year_month": "2021-02"
        },
        {
            "sales_revenue (APAC)": 175133514.0102539,
            "calendar_year_month": "2021-03"
        },
        {
            "sales_revenue (APAC)": 177418964.04003906,
            "calendar_year_month": "2021-04"
        },
        {
            "sales_revenue (APAC)": 176662679.48583984,
            "calendar_year_month": "2021-05"
        },
        {
            "sales_revenue (APAC)": 164020124.6628418,
            "calendar_year_month": "2021-06"
        },
        {
            "sales_revenue (APAC)": 181107034.6279297,
            "calendar_year_month": "2021-07"
        },
        {
            "sales_revenue (APAC)": 181012573.88867188,
            "calendar_year_month": "2021-08"
        },
        {
            "sales_revenue (APAC)": 176558670.76904297,
            "calendar_year_month": "2021-09"
        },
        {
            "sales_revenue (APAC)": 188562113.61279297,
            "calendar_year_month": "2021-10"
        },
        {
            "sales_revenue (APAC)": 185162145.9428711,
            "calendar_year_month": "2021-11"
        },
        {
            "sales_revenue (APAC)": 180892899.7861328,
            "calendar_year_month": "2021-12"
        },
        {
            "sales_revenue (APAC)": 174629533.1328125,
            "calendar_year_month": "2022-01"
        },
        {
            "sales_revenue (APAC)": 164407980.0126953,
            "calendar_year_month": "2022-02"
        },
        {
            "sales_revenue (APAC)": 176081654.2685547,
            "calendar_year_month": "2022-03"
        },
        {
            "sales_revenue (APAC)": 175201052.57958984,
            "calendar_year_month": "2022-04"
        },
        {
            "sales_revenue (APAC)": 179054468.14501953,
            "calendar_year_month": "2022-05"
        },
        {
            "sales_revenue (APAC)": 170281538.96484375,
            "calendar_year_month": "2022-06"
        },
        {
            "sales_revenue (APAC)": 178716475.00097656,
            "calendar_year_month": "2022-07"
        },
        {
            "sales_revenue (APAC)": 181057978.46240234,
            "calendar_year_month": "2022-08"
        },
        {
            "sales_revenue (APAC)": 173345974.9296875,
            "calendar_year_month": "2022-09"
        },
        {
            "sales_revenue (APAC)": 182912119.3569336,
            "calendar_year_month": "2022-10"
        },
        {
            "sales_revenue (APAC)": 182462228.20117188,
            "calendar_year_month": "2022-11"
        },
        {
            "sales_revenue (APAC)": 176094188.00927734,
            "calendar_year_month": "2022-12"
        },
        {
            "sales_revenue (APAC)": 188040144.37304688,
            "calendar_year_month": "2023-01"
        },
        {
            "sales_revenue (APAC)": 169532320.8461914,
            "calendar_year_month": "2023-02"
        },
        {
            "sales_revenue (APAC)": 176483104.60498047,
            "calendar_year_month": "2023-03"
        },
        {
            "sales_revenue (APAC)": 174251156.90234375,
            "calendar_year_month": "2023-04"
        },
        {
            "sales_revenue (APAC)": 192885768.12841797,
            "calendar_year_month": "2023-05"
        },
        {
            "sales_revenue (APAC)": 178886968.15673828,
            "calendar_year_month": "2023-06"
        },
        {
            "sales_revenue (APAC)": 185128023.42871094,
            "calendar_year_month": "2023-07"
        },
        {
            "sales_revenue (APAC)": 177532004.5805664,
            "calendar_year_month": "2023-08"
        },
        {
            "sales_revenue (APAC)": 173254601.27929688,
            "calendar_year_month": "2023-09"
        },
        {
            "sales_revenue (APAC)": 181657910.50439453,
            "calendar_year_month": "2023-10"
        },
        {
            "sales_revenue (APAC)": 173875058.08544922,
            "calendar_year_month": "2023-11"
        },
        {
            "sales_revenue (APAC)": 183700644.91503906,
            "calendar_year_month": "2023-12"
        },
        {
            "sales_revenue (APAC)": 178430747.99316406,
            "calendar_year_month": "2024-01"
        }
    ],
    // fetchOutliers mocks
    "fetchOutliers:clickhouse:default:sales_monthly:sales:date": [
        { "Calendar Date": "2023-02-14", value: 25000, is_outlier: true, z_score: 3.5 },
        { "Calendar Date": "2023-07-04", value: 5000, is_outlier: true, z_score: -2.8 },
    ],


    "fetchCategoricalOverTime": {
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
    },


    "fetchUnivariateNumerical": {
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
    },

    "fetchUnivariateCategorical": {
        "categories": [
            "46-60",
            "31-45",
            ">60",
            "18-30",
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
    },

    "fetchBivariateNumerical": {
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
    },


    "fetchBivariateCategorical": {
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
                "50.0%"
            ],
            [
                "0.0%",
                "100.0%"
            ],
            [
                "0.0%",
                "25.0%"
            ],
            [
                "0.0%",
                "45.0%"
            ],
            [
                "0.0%",
                "100.0%"
            ]
        ],
        "margins": false
    },

    "fetchStats:clickhouse:kimball:apac_senna": [{
        "max": 4,
        "min": 3.1416,
        "mean": 10,
        "stddev": -7,
        "unique": 42,
        "target": "sales_revenue (APAC)",
        "missing": 0,
    },],

    // ============================================
    // WILDCARD: Respuesta genérica por defecto
    // ============================================
    "__DEFAULT__": {
        message: "Mock not found for this signature",
        data: []
    }
};


export const { findMock, registerMock, listAvailableMocks } = createMockUtilities(datasetMocks);
export { generateSignature } from "@/utilities/mock_tool";
