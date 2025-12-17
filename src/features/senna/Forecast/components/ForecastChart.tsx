// export class ScenariosChart {
//     colDefs = [
//         {
//             headerName: 'Calendar Date',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-900',
//             field: 'Calendar Date',
//             sort: "desc",
//             sortable: true,
//             flex: 1,
//         }
//     ]

//     colDefsForecast = [
//         {
//             headerName: 'Calendar Date',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-900',
//             field: 'Calendar Date',
//             sort: "asc",
//             sortable: true,
//             flex: 1,
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-sky bg-sky-50 text-sky-900',
//             field: 'autoreg',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-amber bg-amber-50 text-amber-900',
//             field: 'autoregX',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-red bg-red-50 text-red-900',
//             field: 'sarima',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-green bg-green-50 text-green-900',
//             field: 'sarimaX',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-amber bg-amber-50 text-amber-900',
//             field: 'LGBM',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-red bg-red-50 text-red-900',
//             field: 'GradientBoosting',
//             sortable: true,
//             flex: 1
//         }
//     ]

//     constructor(targetCol, dateCol, originalData, targetCols) {
//         this.targetCol = targetCol;
//         this.dateCol = dateCol;
//         this.originalData = originalData;
//         this.targetCols = targetCols;

//         this.layout = {
//             xaxis: {
//                 tickfont: {
//                     family: 'Inter',
//                     size: 14,
//                     color: '#08272C',
//                 },
//                 fixedrange: false,
//                 linecolor: '#12111C5C',
//             },
//             yaxis: {
//                 tickfont: {
//                     family: 'Inter',
//                     size: 14,
//                     color: '#1352BF'
//                 },
//                 fixedrange: false,
//                 linecolor: '#12111C5C',
//             },
//             margin: {
//                 b: 20,
//                 l: 40,
//                 r: 30,
//                 t: 0
//             }
//         };

//         this.originalSeriesChart = {
//             type: "scatter",
//             mode: "lines+markers",
//             marker: {
//                 color: "white",
//                 size: 8,
//                 line: {
//                     color: '#1352BF',
//                     width: 1,
//                 },
//             },
//             line: {
//                 color: '#1352BF',
//                 width: 1,
//             },
//             showlegend: false,
//             // hoverinfo: 'x+y',
//             hovertemplate: '<b>Date:</b> %{x}<br><b>Value:</b> %{y}<br>',
//         };

//         this.chartData = [];
//         this.dataTable = [];
//         this.fullDataTable = [];
//         this.fullChartData = {};
//         this.dataTableAsDict = {}
//         this.colDefsScenarios = [];

//         this._setInitialChartData();
//         // this._setInitialTableData();
//     }

//     _setInitialChartData() {
//         this.targetCols.map((targetCol) => {
//             const traces_x = [];
//             const traces_y = [];

//             for (let i = 0; i < this.originalData.length; i++) {
//                 traces_x.push(this.originalData[i][this.dateCol]);
//                 traces_y.push(this.originalData[i][targetCol]);
//             }

//             this.originalSeriesChart["x"] = traces_x;
//             this.originalSeriesChart["y"] = traces_y;

//             this.fullChartData[targetCol] = {
//                 original: [JSON.parse(JSON.stringify(this.originalSeriesChart))]
//             };
//             // this.fullChartData[targetCol]["original"] = [this.originalSeriesChart];
//             this.chartData = [this.originalSeriesChart];
//         })
//         // let traces_x = [];
//         // let traces_y = [];

//         // for (let i = 0; i < this.originalData.length; i++) {
//         //     traces_x.push(this.originalData[i][this.dateCol]);
//         //     traces_y.push(this.originalData[i][this.targetCol]);
//         // }

//         // this.originalSeriesChart["x"] = traces_x;
//         // this.originalSeriesChart["y"] = traces_y;

//         // this.fullChartData["original"] = [this.originalSeriesChart]
//         // this.chartData = [this.originalSeriesChart];
//     }

//     _setInitialTableData() {
//         const combinedData = {};
//         this.targetCols.map((targetCol) => {
//             this.colDefs.push({
//                 headerName: targetCol,
//                 headerClass: 'ag-grid-blue bg-blue-100 text-blue-900',
//                 field: targetCol,
//                 sortable: true,
//                 flex: 1
//             });
//             this.originalData.forEach(data => {
//                 const date = data[this.dateCol];
//                 if (!combinedData[date]) {
//                     combinedData[date] = {
//                         "Calendar Date": date,
//                         "Actual": data[targetCol].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
//                     };
//                 } else {
//                     combinedData[date][targetCol] = data[targetCol].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
//                 }
//             });
//         });
//         // this.originalData.forEach(data => {
//         //     const date = data[this.dateCol];
//         //     if (!combinedData[date]) {
//         //         combinedData[date] = {
//         //             "Calendar Date": date,
//         //             "Actual": data[this.targetCol].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
//         //         };
//         //     } else {
//         //         combinedData[date]["Actual"] = data[this.targetCol].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
//         //     }
//         // });
//     }

//     _pushScenarioTableData(scenarioName, scenarioData) {
//         this.colDefs.push({
//             headerName: scenarioName,
//             headerClass: 'ag-grid-green bg-green-50 text-green-900',
//             field: scenarioName,
//             sortable: true,
//             flex: 1
//         });

//         let isRepeated = false;


//         this.targetCols.map((targetCol) => {
//             scenarioData.map((data) => {
//                 // console.log("data: ", data);
//                 const date = data[this.dateCol];
//                 const value = data[targetCol].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

//                 if (!this.dataTableAsDict[targetCol]) {
//                     this.dataTableAsDict[targetCol] = {};
//                 }

//                 if (this.dataTableAsDict[targetCol]?.[date]?.[scenarioName]) {
//                     isRepeated = true;
//                     return;
//                 }

//                 // if (isRepeated) {
//                 //     return;
//                 // }

//                 if (!this.dataTableAsDict[targetCol][date]) {
//                     this.dataTableAsDict[targetCol][date] = {
//                         "Calendar Date": date,
//                         [`${scenarioName}`]: value
//                     };
//                 } else {
//                     this.dataTableAsDict[targetCol][date][`${scenarioName}`] = value;
//                 }



//             })
//             this.dataTable = Object.values(this.dataTableAsDict);
//             if (!isRepeated) {
//                 this.fullDataTable[targetCol] = Object.values(this.dataTableAsDict[targetCol]);
//             }
//         });

//         // this.dataTable = Object.values(this.dataTableAsDict);
//     }

//     availableColors = ["#38bdf8", "#f87171", "#FBBF24", "#4ADE80"];
//     scenariosColors = []

//     pushScenario(scenarioName, scenarioData) {
//         const forecastData = scenarioData;
//         if (!forecastData) {
//             return;
//         }

//         const targetKeys = Object.keys(forecastData[0]);
//         const targetCols = targetKeys.filter(key => key !== this.dateCol);

//         let isDuplicate = true;

//         targetCols.map((targetCol) => {
//             const traces_fx = [];
//             const traces_fy = [];

//             for (let i = 0; i < forecastData.length; i++) {
//                 traces_fx.push(forecastData[i][this.dateCol]);
//                 traces_fy.push(forecastData[i][targetCol]);
//             }

//             const existingScenario = this.fullChartData[targetCol]?.[scenarioName];
//             if (existingScenario) {
//                 // Check if the data is identical
//                 const existingX = existingScenario[0].x;
//                 const existingY = existingScenario[0].y;

//                 if (
//                     JSON.stringify(existingX) === JSON.stringify(traces_fx) &&
//                     JSON.stringify(existingY) === JSON.stringify(traces_fy)
//                 ) {
//                     return; // Skip processing if data is identical
//                 }

//                 isDuplicate = false; // Data exists but is not identical, so replace it
//             } else {
//                 isDuplicate = false; // Scenario doesn't exist, so add it
//             }

//             const color = existingScenario
//                 ? this.scenariosColors[targetCol].find(s => s.scenario === scenarioName)?.color
//                 : this.availableColors.pop();

//             const forecastTinyChart = {
//                 type: "scatter",
//                 mode: "lines+markers",
//                 line: {
//                     color: color,
//                     width: 2,
//                 },
//                 showlegend: false,
//                 hovertemplate: '<b>Date:</b> %{x}<br><b>Value:</b> %{y}<br>',
//                 x: traces_fx,
//                 y: traces_fy
//             };

//             if (!this.scenariosColors[targetCol]) {
//                 this.scenariosColors[targetCol] = [];
//             }

//             if (!existingScenario) {
//                 this.scenariosColors[targetCol].push({
//                     "scenario": scenarioName,
//                     "color": color
//                 });
//             }

//             this.fullChartData[targetCol][scenarioName] = [forecastTinyChart];
//         });

//         if (!isDuplicate) {
//             this._pushScenarioTableData(scenarioName, scenarioData);
//         }
//     }

//     selectScenarios(targetCol, scenarios) {
//         this.chartData = [this.fullChartData[targetCol]["original"][0],];
//         for (const scenario in this.fullChartData[targetCol]) {
//             if (scenarios.includes(scenario)) {
//                 this.chartData = this.chartData.concat(this.fullChartData[targetCol][scenario]);
//             }
//         }
//     }

//     selectChartData(targetCol, scenarios) {
//         this.chartData = [this.fullChartData[targetCol]["original"][0],];
//         for (const scenario in this.fullChartData[targetCol]) {
//             if (scenarios.includes(scenario)) {
//                 this.chartData = this.chartData.concat(this.fullChartData[targetCol][scenario]);
//             }
//         }
//     }
// }


// export class ModalEvaluationChart {
//     colDefs = [
//         {
//             headerName: 'Calendar Date',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-900',
//             field: 'Calendar Date',
//             sort: "desc",
//             sortable: true,
//             flex: 1,
//         },
//         {
//             headerName: 'Actual',
//             headerClass: 'ag-grid-blue bg-blue-100 text-blue-900',
//             field: 'Actual',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'autoreg',
//             headerClass: 'ag-grid-sky bg-sky-50 text-sky-900',
//             field: 'Model 1',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'autoregX',
//             headerClass: 'ag-grid-amber bg-amber-50 text-amber-900',
//             field: 'Model 2',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'sarima',
//             headerClass: 'ag-grid-red bg-red-50 text-red-900',
//             field: 'Model 3',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'sarimax',
//             headerClass: 'ag-grid-green bg-green-50 text-green-900',
//             field: 'Model 4',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'LGBM',
//             headerClass: 'ag-grid-amber bg-amber-50 text-amber-900',
//             field: 'Model 5',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'GradientBoosting',
//             headerClass: 'ag-grid-red bg-red-50 text-red-900',
//             field: 'Model 6',
//             sortable: true,
//             flex: 1
//         }
//     ]

//     colDefsForecast = [
//         {
//             headerName: 'Calendar Date',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-900',
//             field: 'Calendar Date',
//             sort: "asc",
//             sortable: true,
//             flex: 1,
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-sky bg-sky-50 text-sky-900',
//             field: 'autoreg',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-amber bg-amber-50 text-amber-900',
//             field: 'autoregX',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-red bg-red-50 text-red-900',
//             field: 'sarima',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-green bg-green-50 text-green-900',
//             field: 'sarimaX',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-amber bg-amber-50 text-amber-900',
//             field: 'LGBM',
//             sortable: true,
//             flex: 1
//         },
//         {
//             headerName: 'Forecasted Values',
//             headerClass: 'ag-grid-red bg-red-50 text-red-900',
//             field: 'GradientBoosting',
//             sortable: true,
//             flex: 1
//         }
//     ]

//     constructor(targetCol, dateCol, originalData, forecastDataArray) {
//         this.targetCol = targetCol;
//         this.dateCol = dateCol;
//         this.originalData = originalData;
//         this.forecastDataArray = forecastDataArray;

//         this.layout = {
//             xaxis: {
//                 tickfont: {
//                     family: 'Inter',
//                     size: 14,
//                     color: '#08272C',
//                 },
//                 fixedrange: false,
//                 linecolor: '#12111C5C',
//             },
//             yaxis: {
//                 tickfont: {
//                     family: 'Inter',
//                     size: 14,
//                     color: '#1352BF'
//                 },
//                 fixedrange: false,
//                 linecolor: '#12111C5C',
//             },
//             margin: {
//                 b: 20,
//                 l: 40,
//                 r: 30,
//                 t: 0
//             }
//         }; // Assuming a generic layout object is defined elsewhere
//         // this.layout.title.text = "Actual - AUTOREG Predictions";

//         this.originalSeriesChart = {
//             type: "scatter",
//             mode: "lines+markers",
//             marker: {
//                 color: "white",
//                 size: 8,
//                 line: {
//                     color: '#1352BF',
//                     width: 1,
//                 },
//             },
//             line: {
//                 color: '#1352BF',
//                 width: 1,
//             },
//             showlegend: false,
//             // hoverinfo: 'x+y',
//             hovertemplate: '<b>Date:</b> %{x}<br><b>Value:</b> %{y}<br>',
//         };

//         this.chartData = [];
//         this.dataTable = [];
//         this.fullChartData = {};

//         this.setTimeSeriesData();
//         // this.setTableData();
//         this.setChartData();
//     }

//     colors = {
//         "sarimaX": {
//             "tiny": "#4ADE80",
//             "shadow": "#bbf7d0",
//             "border": "#16a34a"
//         },
//         "autoregX": {
//             "tiny": "#FBBF24",
//             "shadow": "#fde68a",
//             "border": "#d97706"
//         },
//         "sarima": {
//             "tiny": "#f87171",
//             "shadow": "#fecaca",
//             "border": "#dc2626"
//         },
//         "autoreg": {
//             "tiny": "#38bdf8",
//             "shadow": "#bae6fd",
//             "border": "#0284c7"
//         },
//         "LGBM": {
//             "tiny": "#f87171",
//             "shadow": "#fecaca",
//             "border": "#dc2626"
//         },
//         "GradientBoosting": {
//             "tiny": "#38bdf8",
//             "shadow": "#bae6fd",
//             "border": "#0284c7"
//         }
//     }
//     models = ["sarimaX", "autoregX", "sarima", "autoreg", "LGBM", "GradientBoosting"];

//     isPredict = false;
//     original_data
//     setTimeSeriesData() {
//         let traces_x = [];
//         let traces_y = [];
//         if (this.isPredict) {
//             for (let i = 0; i < this.originalData.length; i++) {
//                 traces_x.push(this.originalData[i][this.dateCol]);
//                 traces_y.push(this.originalData[i][this.targetCol]);
//             }
//         } else {
//             traces_x = this.originalData[this.dateCol];
//             traces_y = this.originalData[this.targetCol];
//         }
//         this.originalSeriesChart["x"] = traces_x;
//         this.originalSeriesChart["y"] = traces_y;

//         this.fullChartData["original"] = [this.originalSeriesChart]

//         this.models.forEach((model) => {
//             const forecastData = this.forecastDataArray[model];
//             if (!forecastData) {
//                 return;
//             }

//             let traces_fx = [];
//             let traces_fy = [];
//             if (this.isPredict) {
//                 for (let i = 0; i < forecastData.length; i++) {
//                     traces_fx.push(forecastData[i][this.dateCol]);
//                     traces_fy.push(forecastData[i][this.targetCol]);
//                 }
//             } else {
//                 traces_fx = forecastData[this.dateCol];
//                 traces_fy = forecastData[this.targetCol];
//             }

//             const forecastTinyChart = {
//                 type: "scatter",
//                 mode: "lines+markers",
//                 line: {
//                     color: this.colors[model].tiny,
//                     width: 2,
//                 },
//                 showlegend: false,
//                 // hoverinfo: 'x+y',
//                 hovertemplate: '<b>Date:</b> %{x}<br><b>Value:</b> %{y}<br>',
//                 x: traces_fx,
//                 y: traces_fy
//             };

//             this.fullChartData[model] = [forecastTinyChart,]
//             // console.log("this chart model: ", this.fullChartData[model])
//             // this.chartData.push(forecastShadowChart);
//             // this.chartData.push(forecastTinyChart);

//         });
//     }

//     bars = {};
//     isChartReady = false;

//     setBarsCharts(barsCharts) {
//         this.bars = barsCharts;
//         let traces_y = [];
//         if (this.isPredict) {
//             for (let i = 0; i < this.originalData.length; i++) {
//                 traces_y.push(this.originalData[i][this.targetCol]);
//             }
//         } else {
//             traces_y = this.originalData[this.targetCol];
//         }

//         this.models.forEach((model) => {
//             const forecastData = this.forecastDataArray[model];
//             const upper = this.bars[model]["upper"];
//             const lower = this.bars[model]["lower"];
//             if (!forecastData) {
//                 return;
//             }

//             let traces_fx = [];
//             if (this.isPredict) {
//                 for (let i = 0; i < forecastData.length; i++) {
//                     traces_fx.push(forecastData[i][this.dateCol]);
//                 }
//             } else {
//                 traces_fx = forecastData[this.dateCol];
//             }

//             const upperChart = {
//                 x: traces_fx,
//                 y: upper,
//                 fill: "tonexty",
//                 fillcolor: this.colors[model].shadow,
//                 line: { width: 0 },
//                 marker: { color: "444" },
//                 mode: "lines",
//                 name: "Upper Bound",
//                 type: "scatter",
//                 showlegend: false,
//             };

//             const lowerChart = {
//                 x: traces_fx,
//                 y: lower,
//                 fill: "tonexty",
//                 fillcolor: this.colors[model].shadow,
//                 line: { width: 0 },
//                 marker: { color: "444" },
//                 mode: "lines",
//                 name: "Lower Bound",
//                 type: "scatter",
//                 showlegend: false,
//             };
//             this.fullChartData[model] = [this.fullChartData[model][0], lowerChart, upperChart, this.fullChartData[model][0]];

//         })
//         this.isChartReady = true;
//     }

//     setTableData() {
//         const combinedData = {};

//         // Add original data to combinedData
//         this.originalData.forEach(data => {
//             const date = data[this.dateCol];
//             if (!combinedData[date]) {
//                 combinedData[date] = { "Calendar Date": date, "Actual": data[this.targetCol].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) };
//             } else {
//                 combinedData[date]["Actual"] = data[this.targetCol].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
//             }
//         });

//         this.models.forEach((model, index) => {
//             const forecastData = this.forecastDataArray[model];
//             if (!forecastData) {
//                 return;
//             }

//             forecastData.forEach(data => {
//                 const date = data[this.dateCol];
//                 if (!combinedData[date]) {
//                     combinedData[date] = { "Calendar Date": date };
//                 } else {
//                     combinedData[date][`Model ${index + 1}`] = data[this.targetCol].toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
//                 }
//             });
//         });

//         // Convert combinedData object to array
//         this.dataTable = Object.values(combinedData);
//     }

//     setPredictionTableData() {
//         const keys = Object.keys(this.forecastDataArray)
//         keys.push(this.dateCol);
//         this.colDefsForecast = this.colDefsForecast.filter(colDef => keys.includes(colDef.field));

//         const combinedData = [];
//         this.models.forEach((model) => {
//             const forecastData = this.forecastDataArray[model];
//             if (!forecastData) {
//                 return;
//             }
//             forecastData.forEach(data => {
//                 const date = data[this.dateCol];
//                 combinedData.push({
//                     "Calendar Date": date,
//                     [model]: Number(data[this.targetCol]).toLocaleString('en-US', { maximumFractionDigits: 0 })
//                 })
//             });
//         });

//         this.dataTable = combinedData;
//     }

//     setChartData(selectedModels) {
//         if (selectedModels) {
//             this.chartData = selectedModels.map(key => this.fullChartData[key]).flat();
//         }
//         else {
//             this.chartData = []
//         }
//         this.chartData.push(this.originalSeriesChart);
//     }
// }