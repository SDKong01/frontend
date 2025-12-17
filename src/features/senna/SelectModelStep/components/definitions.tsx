export const modelsDefs = {
    "sarima": "Seasonal AutoRegressive Integrated Moving Average (SARIMA) models time series data by accounting for seasonality, trends, and noise through differencing, autoregressive, and moving average components.",
    "sarimaX": "Seasonal AutoRegressive Integrated Moving Average with eXogenous variables (SARIMAX) extends SARIMA by incorporating external variables that influence the target time series.",
    "autoreg": "AutoRegressive (AutoReg) model predicts future values of a time series based solely on its past values through linear regression on lagged terms.",
    "autoregX": "AutoRegressive with eXogenous variables (AutoRegX) extends the AutoReg model by including external regressors to improve forecasting accuracy.",
    "xgboost": "xgboost",
    "xgboostX": "xgboostX",
    "LGBM": "Light Gradient Boosting Machine (LGBM) is a gradient boosting framework that uses tree-based learning algorithms to produce accurate predictions.",
    "GradientBoosting": "Gradient Boosting",
}

export const mapeColumnDefs = [
    {
        headerName: 'Target Column',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        headerCheckboxSelection: true,
        checkboxSelection: true,
        field: 'Target Column',
        sortable: true,
        flex: 1,
    },
    {
        headerName: 'Model',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        // headerCheckboxSelection: true,
        // checkboxSelection: true,
        field: 'Model',
        sortable: true,
        flex: 1,
        tooltipValueGetter: (p: any) =>
            (modelsDefs as Record<string, string>)[p.value] || p.value,
    },
    {
        headerName: 'Accuracy',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        headerTooltip: "Mean Absolute Percentage Error",
        field: 'MAPE',
        sortable: true,
        flex: 1
    },
    // {
    //     headerName: 'RMSE',
    //     headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
    //     headerTooltip: "Average Prediction Interval (Measures the spread in the prediction interval)",
    //     field: 'RMSE',
    //     sortable: true,
    //     flex: 1
    // },
    // {
    //     headerName: 'MAE',
    //     headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
    //     headerTooltip: "Mean Absolute Error (Measures the average error in the point forecast from actual)",
    //     field: 'MAE',
    //     sortable: false,
    //     flex: 1
    // },
    {
        headerName: 'Bias',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        headerTooltip: "Normalized Forecasting Metric (Measures bias in a forecast)",
        field: 'NFM',
        sortable: false,
        flex: 1
    },
    {
        headerName: 'Spread',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        headerTooltip: "Average Prediction Interval (Mean Percentage Prediction Interval)",
        field: 'MAPI',
        sortable: false,
        flex: 1
    }
];

export const modelColdefs = [
    {
        headerName: 'Calendar Date',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-900',
        headerTooltip: 'Calendar Date',
        field: 'Calendar Date',
        sortable: true,
        flex: 1,
    },
    {
        headerName: 'Actual',
        headerClass: 'ag-grid-blue bg-blue-100 text-blue-900',
        headerTooltip: 'Actual',
        field: 'Actual',
        sortable: true,
        flex: 1
    },
    {
        headerName: 'Prediction',
        headerClass: 'ag-grid-sky bg-sky-50 text-sky-900',
        headerTooltip: 'Prediction',
        field: 'Prediction',
        sortable: true,
        flex: 1
    },
    {
        headerName: 'Lower CI',
        headerClass: 'ag-grid-amber bg-amber-50 text-amber-900',
        headerTooltip: 'Lower CI',
        field: 'Lower CI',
        sortable: true,
        flex: 1
    },
    {
        headerName: 'Upper CI',
        headerClass: 'ag-grid-red bg-red-50 text-red-900',
        headerTooltip: 'Upper CI',
        field: 'Upper CI',
        sortable: true,
        flex: 1
    },
    {
        headerName: 'APE',
        headerClass: 'ag-grid-green bg-green-50 text-green-900',
        headerTooltip: 'APE',
        field: 'APE',
        sortable: true,
        flex: 1,
        valueFormatter: (params: { value: any; }) => {
            const value = params.value;
            return value !== undefined && value !== null
                ? `${(value * 100).toFixed(2)}%`
                : '';
        }
    }
];

export const multiSeriesColDef = [
    {
        headerName: 'Target Column',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        headerCheckboxSelection: true,
        checkboxSelection: true,
        field: 'Target Column',
        sortable: true,
        flex: 1,
    },
    {
        headerName: 'Model',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        // headerCheckboxSelection: true,
        // checkboxSelection: true,
        field: 'Model',
        sortable: true,
        flex: 1,
        tooltipValueGetter: (p: { value: string | number; }) =>
            (modelsDefs as Record<string, string>)[String(p.value)] || p.value,
    },
    {
        headerName: 'Accuracy',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        headerTooltip: "Mean Absolute Percentage Error",
        field: 'MAPE',
        sortable: true,
        flex: 1
    },

    {
        headerName: 'Bias',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        headerTooltip: "Normalized Forecasting Metric (Measures bias in a forecast)",
        field: 'NFM',
        sortable: false,
        flex: 1
    },
    {
        headerName: 'Spread',
        headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
        headerTooltip: "Average Prediction Interval (Mean Percentage Prediction Interval)",
        field: 'MAPI',
        sortable: false,
        flex: 1
    }
];