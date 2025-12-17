// /* eslint-disable @typescript-eslint/ban-ts-comment */
// // @ts-nocheck
// import { useRef, useState, useEffect, useCallback, useMemo } from "react";
// import { useDataset } from "../../../../contexts";
// import { nextButton, saveStepData, updateDescription, updateTitle } from "../../../../contexts/actions/datasetActions";
// import { nextButton, saveStepData, updateDescription, updateTitle } from "../../../../contexts/actions/datasetActions";
// import axiosFastAPI from "../../../../service/axios-fastAPI";
// import { AgGridReact } from "ag-grid-react";
// import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../../../ui/Select";
// import { useToast } from "../../../../hooks";
// import ExpertSettingsPopover from "./Dialogs/ExpertSettingsPopover";
// import ExpertSettingButton from "./ExpertSettingButton";
// import apiEndpoints from "../../../../constants/apiEndpoints";
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../../ui/Dialog";
// import { Button } from "../../../ui/Button";
// import SaveFlowDialog from "../Predict/Dialogs/SaveFlowDialog";
// import { toTitleCase } from "../../../../lib/parsersLib";
// import { DotLottieReact } from '@lottiefiles/dotlottie-react';
// import ChartAnimation from "@/components/animations/Chart.json";
// import { modelsDefs } from "./definitions";
// import { modelsDefs } from "./definitions";
// import { parseModelsTable } from "./parsers";
// import ModelTabsData from "./ModelTableAndChart";
// import ForecastWindowDialog from "./forecastWindowDialog";
// import SettingsChangedAlertDialog from "./Dialogs/SettingsChangedAlertDialog";


// const ModelEvaluation = (params) => {
//     const { action, overrideHeader = true, setHeaderRight } = params;
//     const metricsTableRef = useRef(null);
//     const { toast } = useToast();
//     const [isOpenForecastWindow, setIsOpenForecastWindow] = useState(false);
//     const [isOpenExpertSettings, setIsOpenExpertSettings] = useState(false);
//     const [avaliableModalLoading, setAvaliableModalLoading] = useState(true);
//     const [predictionTableLoading, setPredictionTableLoading] = useState(true);
//     const [showSettingsChanged, setShowSettingsChanged] = useState(false);

//     const [tableData, setTableData] = useState([]);
//     const [metricsTableData, setMetricsTableData] = useState([]);
//     const [seriesChartData, setSeriesChartData] = useState(null);
//     const [modelSelected, setModelSelected] = useState([]);
//     const [showMissingModel, setShowMissingModel] = useState(false);


//     // Dialogs
//     const [wantToMakeForeCastDialog, setWantToMakeForeCastDialog] = useState(false);
//     const [isOpenSaveFlowDialog, setIsOpenSaveFlowDialog] = useState(false);

//     const { allStepsData, dispatch } = useDataset();
//     const { allStepsData, dispatch } = useDataset();
//     const { dataset, selectedParams, flowId } = allStepsData;
//     const modalData = useMemo(() => allStepsData, [allStepsData]);
//     const [choosenTargetCol, setChoosenTargetcol] = useState(modalData.availableTargetCols[0]);
//     const [chartTargetCols, setTargetCols] = useState(modalData.availableTargetCols);

//     const [choosenModelsChart, setChoosenModelsChart] = useState([]);
//     const isSinglePredictiveModel = useMemo(() => modalData.predictiveModel === "single-line", []);


//     const [loadCorrPercent, setLoadPercent] = useState(0);


//     const [tablesModel, setTablesModel] = useState({});
//     const [extFeatures, setExtFeatures] = useState();
//     const [availableModels, setAvailableModels] = useState([]);
//     const [bestModel, setBestModel] = useState(null);

//     const [selectModelOptions, setSelectModelOptions] = useState([]);

//     const processBestModels = (data) => {
//         const computeMetrics = (modelData) => {
//             const sums = {};
//             const counts = {};

//             for (const obj of modelData) {
//                 for (const key in obj) {
//                     if (key === "Model" || key === "Target Column") continue; // Skip non-numeric keys
//                     if (!sums.hasOwnProperty(key)) {
//                         sums[key] = 0;
//                         counts[key] = 0;
//                     }
//                     sums[key] += Math.abs(obj[key]);
//                     counts[key] += 1;
//                 }
//             }

//             const averages = {};
//             for (const key in sums) {
//                 averages[key] = sums[key] / counts[key];
//             }
//             return averages;
//         };

//         const metrics = Object.entries(data).map(([key, value]) => ({
//             model: key,
//             ...computeMetrics(value),
//         }));

//         return metrics;
//     };

//     const bestModelOptions = (data) => {
//         const options = [
//             {
//                 "value": "Maximize Accuracy",
//                 "key": "Maximize Accuracy",
//                 "label": "Maximize Accuracy",
//                 "model": data.reduce((prev, curr) => (prev.MAPE < curr.MAPE ? prev : curr)).model,
//             },
//             {
//                 "value": "Minimize Bias",
//                 "key": "Minimize Bias",
//                 "label": "Minimize Bias",
//                 "model": data.reduce((prev, curr) => (prev.NFM < curr.NFM ? prev : curr)).model,
//             },
//             {
//                 "value": "Minimize Spread",
//                 "key": "Minimize Spread",
//                 "label": "Minimize Spread",
//                 "model": data.reduce((prev, curr) => (prev.MAPI < curr.MAPI ? prev : curr)).model,
//             },
//         ];

//         return options;
//     };



//     useEffect(() => {
//         if (!overrideHeader) return;
//         dispatch(updateTitle("Model Evaluation"))
//         dispatch(updateDescription("Now you use the chosen model to analyze your data and generate insights. This could involve predicting future values, identifying key factors, or classifying data points."))
//     }, [dispatch, overrideHeader])

//     useEffect(() => {
//         if (!setHeaderRight) return;
//         setHeaderRight(
//             <ExpertSettingButton onClick={() => setIsOpenExpertSettings(true)} />
//         );
//         return () => setHeaderRight(null);
//     }, [setHeaderRight]);

//     useEffect(() => {
//         const payload = {
//             dataset_id: allStepsData.dataset,
//             front_parameters: allStepsData
//         };
//         if (flowId) {
//             payload.flow_id = flowId;
//         }
//         axiosFastAPI.patch(`${apiEndpoints.flow}?session_id=${allStepsData.session_id}`, payload).then(() => {
//         }).catch(error => {
//             toast({
//                 title: `Error Saving Flow!`,
//                 type: 'error'
//             });
//             console.log(error)
//         }).finally(() => {
//             // setIsSavingFlow(false);
//         })
//     }, [])

//     const [fullMetricsData, setFullMetricsData] = useState([]);




//     useEffect(() => {
//         if (availableModels.length === 0) {
//             return;
//         }
//         const resultList = [];
//         const tempModels = availableModels.map((model) => model.value);
//         tempModels.map(
//             (model) => {
//                 if (tableData[model].hasOwnProperty(choosenTargetCol)) {
//                     const element = tableData[model][choosenTargetCol];
//                     resultList.push({
//                         ...element,
//                         MAPE: (Number(element.MAPE) * 100).toFixed(2) + "%",
//                         MAE: Number(element.MAE).toLocaleString('en-US', { maximumFractionDigits: 2 }),
//                         NFM: (Number(element.NFM) * 100).toFixed(2) + "%",
//                         MAPI: (Number(element.MAPI) * 100).toFixed(2) + "%",
//                     });
//                 }
//             }
//         );
//         setMetricsTableData(resultList)
//     }, [tableData, choosenTargetCol, selectModelOptions]);

// const fetchViewModelsResult = useCallback(async () => {
//   try {
//     setPredictionTableLoading(true);

//     const url = `${apiEndpoints.timeSeriesModels}?flow_id=${flowId}`;
//     const { data } = await axiosFastAPI.post(url, { features: allStepsData?.choosenFeatures });

//     if (data.status !== "READY") {
//       setLoadPercent(data.loading_percent || 0);
//       return false; // not ready yet
//     }

//     const { original_data, ...models_charts } = data?.models?.charts;
//     const predict = new ModalEvaluationChart(
//       allStepsData?.selectedParams?.params?.target_col,
//       allStepsData?.selectedParams?.params?.date_col,
//       original_data,
//       models_charts,
//       modalData.availableTargetCols
//     );

//     setBestModel(Object.keys(data?.models?.table)[0]);

//     const tempFullTableData = Object.entries(data?.models?.table).reduce((acc, [key, value]) => {
//       acc[key] = Object.values(value);
//       return acc;
//     }, {});

//     const metrics = processBestModels(tempFullTableData);
//     setSelectModelOptions(bestModelOptions(metrics));
//     setFullMetricsData(tempFullTableData);

//     predict.setTimeSeriesData();
//     setSeriesChartData(predict);

//     setTableData(data?.models?.table);
//     setExtFeatures(data?.models?.features);

//     setAvailableModels(
//       Object.keys(data?.models?.table).map((model, index) => ({
//         index,
//         value: model,
//         label: model,
//       }))
//     );

//     setAvaliableModalLoading(false);
//     setPredictionTableLoading(false);

//     return true; // ready
//   } catch (error) {
//     console.error("error fetching models", error);
//     toast({ title: "Error fetching results", type: "error" });
//     setPredictionTableLoading(false);
//     return false;
//   }
// }, [flowId, allStepsData, modalData, toast]);

// // 2) extract the resultsTable logic into its own callback
// const fetchResultsTable = useCallback(async () => {
//   try {
//     const { data } = await axiosFastAPI.get(`${apiEndpoints.resultsTable}?flow_id=${flowId}`);

//     const tempTableData = {};
//     Object.entries(data).forEach(([modelName, targets]) => {
//       modalData.availableTargetCols.forEach((targetC) => {
//         const parsedTable = parseModelsTable(
//           selectedParams?.params?.date_col,
//           targets[targetC],
//           targetC
//         );
//         if (!tempTableData[targetC]) tempTableData[targetC] = [];
//         tempTableData[targetC].push({
//           show: true,
//           data: parsedTable,
//           modelName,
//         });
//       });
//     });

//     setTablesModel(tempTableData);
//   } catch (error) {
//     console.error("error fetching results table", error);
//     toast({ title: "Error fetching results table", type: "error" });
//   }
// }, [flowId, modalData, selectedParams, toast]);


// useEffect(() => {
//   const poll = async (timerId?: ReturnType<typeof setInterval>) => {
//     const ready = await fetchViewModelsResult();
//     if (ready && timerId) {
//       clearInterval(timerId);
//       await fetchResultsTable();
//     }
//   };

//   const intervalId = setInterval(() => {
//     void poll(intervalId);
//   }, 15000);

//   void poll(intervalId);

//   return () => clearInterval(intervalId);
// }, [fetchViewModelsResult, fetchResultsTable]); 

// const onConfirmHandler = async () => {
//   setShowSettingsChanged(false);
//   setAvaliableModalLoading(true);
//   setPredictionTableLoading(true);

//   const poll = async (timerId: ReturnType<typeof setInterval>) => {
//     const ready = await fetchViewModelsResult();
//     if (ready) {
//       clearInterval(timerId); 
//       await fetchResultsTable();
//       setAvaliableModalLoading(false);
//       setPredictionTableLoading(false);
//     }
//   };
//   const intervalId = setInterval(() => {
//     void poll(intervalId);
//   }, 10000);

//   // run immediately once
//   await poll(intervalId);
// };


//     const closeWantToMakeForeCast = () => {
//         setWantToMakeForeCastDialog(false);
//     }

//     const closeSaveFlowDialogHandler = () => {
//         setIsOpenSaveFlowDialog(false);
//     }

//     // const onSubmit = () => {
//     //     if (modelSelected && modelSelected.length == 1) {
//     //         setWantToMakeForeCastDialog(true);
//     //         // setIsOpenForecastWindow(true);
            
//         } else if (modelSelected && modelSelected.length > 1) {
//             toast({
//                 title: "Select only one model to proceed",
//                 type: "error"
//             })
//         }
//         else {
//             toast({
//                 title: "Select a model to proceed",
//                 type: "error"
//             })
//             setShowMissingModel(true);
//         }
//     };

//     const onSaveClickHandler = () => {
//         closeWantToMakeForeCast();
//         setIsOpenSaveFlowDialog(true);

//     };

//     const nextPageHandler = () => {
//         dispatch(nextButton());
//     }

//     useEffect(() => {
//         if (metricsTableRef.current && seriesChartData) {
//             metricsTableRef.current.api.forEachNode(node => node.rowIndex === 1 ? node.setSelected(true) : node.setSelected(false));
//         }
//     }, [metricsTableData, seriesChartData])

//     const setChoosenBestModel = (model, checkSingle = false) => {
//         if (checkSingle && !isSinglePredictiveModel) {
//             return
//         }
//         const parsedModel = selectModelOptions.find((m) => m.value === model);
//         if (!parsedModel) {
//             return;
//         }
//         setChoosenModelsChart([parsedModel.model]);
//         setModelSelected([parsedModel.model]);

//         setShowMissingModel(false);
//         dispatch(saveStepData({ models: [parsedModel.model] }));
//     }

//     const setChoosenBestModelTable = (model) => {
//         if (!isSinglePredictiveModel) {
//             return
//         }
//         setChoosenModelsChart([model]);
//     }

//     const onSelectionModel = useCallback(() => {
//         if (!metricsTableRef.current) {
//             return;
//         }
//         const selectedRows = metricsTableRef.current.api.getSelectedRows();
//         const models_name = selectedRows.map((model) => model.Model);
//         setChoosenModelsChart(models_name);
//         setModelSelected(models_name);
//         setShowMissingModel(false);
//         dispatch(saveStepData({ models: models_name }));
//     }, [dispatch]);

//     useEffect(() => {
//         if (action === "modify") {
//             setModelSelected(allStepsData?.models);
//         }
//     }, [])


//     const formattedLoadCorrPercent = !Number.isNaN(loadCorrPercent) ? loadCorrPercent.toFixed(1) : '';

//     useEffect(() => {
//         seriesChartData && seriesChartData.setChartData(chartTargetCols, choosenModelsChart)
//     }, [chartTargetCols, choosenModelsChart])

//     const onClickFeature = (params) => (
//         <div onClick={() => {
//             setTargetCols([params.data["Target Column"],]);
//             setChoosenTargetcol(params.data["Target Column"]);
//             setChoosenBestModelTable(params.data.Model);
//         }}
//             className="flex items-center cursor-pointer">
//             {`${toTitleCase(params.getValue())}`}
//         </div>
//     );

//     const onClickMetric = (params) => (
//         <div onClick={() => {
//             setTargetCols([params.data["Target Column"],]);
//             setChoosenTargetcol(params.data["Target Column"]);
//             setChoosenBestModelTable(params.data.Model);

//         }}
//             className="flex items-center cursor-pointer">
//             {isNaN(params.getValue()) ? `${params.getValue()}` : `${params.getValue().toFixed(4)}`}
//         </div>
//     );

//     const mapeColumnDefs = [
//         {
//             headerName: 'Target Column',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
//             field: 'Target Column',
//             sortable: true,
//             flex: 1,
//             cellRenderer: onClickFeature,
//         },
//         {
//             headerName: 'Model',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
//             field: 'Model',
//             sortable: true,
//             flex: 1,
//             tooltipValueGetter: (p) =>
//                 modelsDefs[p.value] || p.value,
//             cellRenderer: onClickFeature
//         },
//         {
//             headerName: 'Accuracy',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
//             headerTooltip: "Mean Absolute Percentage Error",
//             field: 'MAPE',
//             sortable: true,
//             flex: 1,
//             cellRenderer: onClickMetric
//         },
//         {
//             headerName: 'Bias',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
//             headerTooltip: "Normalized Forecasting Metric (Measures bias in a forecast)",
//             field: 'NFM',
//             sortable: false,
//             flex: 1,
//             cellRenderer: onClickMetric
//         },
//         {
//             headerName: 'Spread',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
//             headerTooltip: "Average Prediction Interval (Mean Percentage Prediction Interval)",
//             field: 'MAPI',
//             sortable: false,
//             flex: 1,
//             cellRenderer: onClickMetric
//         }
//     ];

//     const selectionColumnDef = useMemo(() => {
//         return {
//             sortable: false,
//             width: 170,
//             maxWidth: 200,
//             suppressHeaderMenuButton: true,
//             pinned: 'left',
//             headerClass: 'ag-grid-green bg-green-50 text-green-900',
//             headerName: 'Keep for Model',
//         };
//     }, []);

//     const mapeSingleColumnDefs = [
//         {
//             headerName: 'Model',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
//             field: 'Model',
//             sortable: true,
//             flex: 1,
//             tooltipValueGetter: (p) =>
//                 modelsDefs[p.value] || p.value,
//             cellRenderer: onClickFeature
//         },
//         {
//             headerName: 'Accuracy',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
//             headerTooltip: "Mean Absolute Percentage Error",
//             field: 'MAPE',
//             sortable: true,
//             flex: 1,
//             cellRenderer: onClickMetric
//         },
//         {
//             headerName: 'Bias',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
//             headerTooltip: "Normalized Forecasting Metric (Measures bias in a forecast)",
//             field: 'NFM',
//             sortable: false,
//             flex: 1,
//             cellRenderer: onClickMetric
//         },
//         {
//             headerName: 'Spread',
//             headerClass: 'ag-grid-slate bg-slate-50 text-slate-800',
//             headerTooltip: "Average Prediction Interval (Mean Percentage Prediction Interval)",
//             field: 'MAPI',
//             sortable: false,
//             flex: 1,
//             cellRenderer: onClickMetric
//         }
//     ];
//     const rowSelection = "single";

//     const TableComponent = useMemo(() => {
//         return (
//             isSinglePredictiveModel ? (
//                 <AgGridReact
//                     columnDefs={mapeSingleColumnDefs}
//                     rowData={metricsTableData}
//                     ref={metricsTableRef}
//                     selectionColumnDef={selectionColumnDef}
//                     onSelectionChanged={onSelectionModel}
//                     tooltipMouseTrack={true}
//                     tooltipShowDelay={100}
//                     rowSelection={rowSelection}
//                 />
//             ) : (
//                 <AgGridReact
//                     columnDefs={mapeColumnDefs}
//                     rowData={fullMetricsData[bestModel]}
//                     ref={metricsTableRef}
//                     rowSelection="multiple"
//                     onSelectionChanged={onSelectionModel}
//                     tooltipMouseTrack={true}
//                     tooltipShowDelay={100}
//                 />
//             )

//         )
//     }, [isSinglePredictiveModel, fullMetricsData, choosenTargetCol, metricsTableData, bestModel]);

//     const onSaveForecastWindow = async (forecastWindow) => {
//         const dictData = {
//             dataset_id: dataset,
//             forecast_window: forecastWindow,
//             target_column: selectedParams.params.target_col,
//             analysis_type: selectedParams.params.analysis_type,
//             date_column: selectedParams.params.date_col || "Calendar Date",
//         }
//         const url = `${apiEndpoints.inputParameters}?flush_cache=false`;
//         const response = await axiosFastAPI.post(url, { ...dictData });
//         if (response?.status !== 200) {
//             toast({
//                 title: "Error Loading Data, please check your parameters",
//                 type: 'error'
//             });
//             return false;
//         } else {
//             setWantToMakeForeCastDialog(true);
//         };
//     }

//         return (
//             <div>
//                 <ForecastWindowDialog
//                     isOpen={isOpenForecastWindow}
//                     onClose={() => setIsOpenForecastWindow(false)}
//                     onSave={onSaveForecastWindow}
//                 />
//                 {/* Dialog */}
//                 <Dialog open={wantToMakeForeCastDialog} onOpenChange={closeWantToMakeForeCast}>
//                     <DialogContent shouldHideCloseIcon={false} className="sm:max-w-[425px] lg:max-w-[512px] bg-white p-6 gap-0">
//                         <DialogHeader>
//                             <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold pb-2">Do you want to make a forecast right now?</DialogTitle>
//                             <DialogDescription className="font-nunito font-normal text-slate-500 text-sm leading-5">
//                                 {`Please confirm your choices below. 'Save Model' will save the current model settings, and 'Go To Forecast' will take you to the forecasting interface. These actions can be performed separately.`}
//                             </DialogDescription>
//                         </DialogHeader>
//                         <DialogFooter className="mt-4">
//                             <Button
//                                 className={`font-nunito font-bold flex items-center gap-2 py-2 px-4 border border-slate-200 text-slate-900 bg-white hover:text-slate-900 hover:bg-slate-100 text-[14px] rounded-[6px]`}
//                                 onClick={closeWantToMakeForeCast}
//                             >
//                                 Cancel
//                             </Button>
//                             <Button
//                                 className={`font-nunito font-bold flex items-center gap-2 py-2 border-none px-4 border text-green-900 bg-green-200 hover:text-green-950 hover:bg-green-300 text-[14px] rounded-[6px]`}
//                                 onClick={onSaveClickHandler}
//                             >
//                                 Deploy Flow
//                             </Button>
//                             <Button
//                                 className={`font-nunito font-bold flex items-center gap-2 py-2 border-none px-4 border text-green-900 bg-green-200 hover:text-green-950 hover:bg-green-300 text-[14px] rounded-[6px]`}
//                                 onClick={nextPageHandler}
//                             >
//                                 Go To Forecast
//                             </Button>
//                         </DialogFooter>
//                     </DialogContent>
//                 </Dialog>
//                 <SaveFlowDialog
//                     isOpen={isOpenSaveFlowDialog}
//                     onClose={closeSaveFlowDialogHandler}
//                 />
//                 {isOpenExpertSettings && (
//                     <ExpertSettingsPopover
//                         onClose={() => setIsOpenExpertSettings(false)}
//                         onSaved={() => { setIsOpenExpertSettings(false); setShowSettingsChanged(true); }}
//                     />
//                 )}
//                 <SettingsChangedAlertDialog
//                     open={showSettingsChanged}
//                     onCancel={() => setShowSettingsChanged(false)}
//                     onConfirm={onConfirmHandler}
//                 />
//                 {avaliableModalLoading || predictionTableLoading ? (
//                     <div className="flex flex-col mt-2 justify-center items-center">
//                         <DotLottieReact
//                             data={ChartAnimation}
//                             background="transparent"
//                             speed="1"
//                             direction="1"
//                             loop
//                             controls
//                             autoplay
//                             className="w-52 h-52"
//                         />
//                         <p className="mt-1 text-color-primary font-semibold font-nunito">{`This might take a few minutes, please don't close your browser.`}</p>
//                         {loadCorrPercent ? (
//                             <>
//                                 <br />
//                                 <br />
//                                 <p className="mt-1 text-color-primary font-semibold font-nunito">
//                                     Loading {formattedLoadCorrPercent}%
//                                 </p>
//                             </>
//                         ) : (<></>)}

//                     </div>
//                 ) : (
//                     <> 
//                         {!isSinglePredictiveModel && selectModelOptions.length > 0 && (
//                             <div className="px-6 py-4">
//                                 <div>
//                                     <div className="font-bold text-sm text-slate-900 font-nunito">Select a model based on</div>
//                                     <Select onValueChange={setChoosenBestModel} defaultValue={selectModelOptions[0]?.value} className="font-nunito">
//                                         <SelectTrigger className="bg-white font-nunito border-slate-300 placeholder:text-slate-400 focus-visible:ring-0 focus:border-green-500 focus:ring-0 focus:ring-offset-0">
//                                             <SelectValue placeholder="Select an option" className="border-none bg-white font-nunito" />
//                                         </SelectTrigger>
//                                         <SelectContent className="font-nunito">
//                                             {selectModelOptions.map((col) => (
//                                                 <SelectItem className="font-nunito" value={col.value} key={col.key}>{col.label}</SelectItem>
//                                             ))}
//                                         </SelectContent>
//                                     </Select>
//                                 </div>
//                             </div>)}
//                         {fullMetricsData && (
//                             <div className="ag-theme-quartz mt-4" style={{ height: 215 }}>
//                                 {TableComponent}
//                             </div>
//                         )}
//                         {
//                             showMissingModel && (
//                                 <div className="mt-2">
//                                     <p className="text-red-600 font-nunito">Please select a model to proceed</p>
//                                 </div>
//                             )
//                         }
//                         <ModelTabsData
//                             tablesModel={tablesModel}
//                             choosenTargetCol={choosenTargetCol}
//                             seriesChartData={seriesChartData}
//                             modelSelected={modelSelected}
//                             chartTargetCols={chartTargetCols}
//                             metricsTableData={metricsTableData}
//                             extFeatures={extFeatures}
//                             choosenModelsChart={choosenModelsChart}
//                             modelsDefs={modelsDefs}
//                             setTargetCols={setTargetCols}
//                         />
//                         />
//                     </>
//                 )
//                 }
//             </div >
//         );
//     };

//     export default ModelEvaluation;
