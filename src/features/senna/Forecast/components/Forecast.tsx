// import { useRef, useState, useEffect, useMemo } from "react";
// import { useDataset } from "../../../../contexts";
// import { updateButtonTitle, updateDescription, updateTitle, saveStepData } from "../../../../contexts/actions/datasetActions";
// import { ExclamationCircleIcon } from "@heroicons/react/outline";
// import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../../../ui/Form";
// import MultipleSelector from "../../../ui/MultipleSelector";
// import { useForm } from "react-hook-form";
// import axiosFastAPI from "../../../../service/axios-fastAPI";
// import { AgGridReact } from "ag-grid-react";
// import { useToggle } from "../../../../hooks";
// import dynamic from "next/dynamic";
// import { ChevronDownIcon } from "../../../icons";
// import apiEndpoints from "../../../../constants/apiEndpoints";
// import { ChevronUpIcon, RefreshCcw } from "lucide-react";
// import SaveFlowDialog from "./Dialogs/SaveFlowDialog";
// import { toTitleCase } from "../../../../lib/parsersLib";
// import ChartAnimation from "@/components/animations/Chart.json";
// import { DotLottieReact } from '@lottiefiles/dotlottie-react';
// import { CirclePlus } from "lucide-react";
// import { Button } from "../../../ui/Button";
// import SaveScenarioChange from "./Dialogs/SaveScenarioDialog";
// import { useAppContext } from "./context";
// import TargetWidget from "../targeColsWidget";

// // const DynamicPlot = dynamic(import("@/components/forms/Plot"), {
// //     ssr: false,
// // });


// // const ForeCast = ({ setActiveTab }) => {

//     const gridRef = useRef(null);
//     const {
//         setIsOpenSaveScenarioChanges,
//         setIsDatatoReview,
//         prevState,
//         isFinalModelReady,
//         scenarios,
//         setScenarios,
//         seriesChartData,
        
//     } = useAppContext();
//     const [foreCastDataLoading, setForeCastDataLoading] = useState(true);


// //     // Dialog
// //     const [isOpenSaveFlowDialog, setIsOpenSaveFlowDialog] = useState(false);
// //     const [isOpenRememberSaveFlowDialog, setIsOpenRememberSaveFlowDialog] = useState(false);

//     const [showChart, toggleShowChart] = useToggle(true);
//     const { allStepsData, dispatch } = useDataset();
//     const { flowId } = allStepsData;
//     const modalData = useMemo(() => allStepsData, [allStepsData]);
//     const [choosenTargetCol, setChoosenTargetcol] = useState(modalData.availableTargetCols[0]);
//     const isSinglePredictiveModel = useMemo(() => modalData.predictiveModel === "single-line", []);
//     const [forecastUrl, setForecastUrl] = useState(`${apiEndpoints.exportForecastResults}`);

//     const [extFeatures, setExtFeatures] = useState([]);

//     const scenarioForm = useForm();

//     useEffect(() => {
//         if (prevState && prevState?.queue.length > 1) {
//             setIsOpenSaveScenarioChanges(true);
//         }
//     }, []);

// //     useEffect(() => {
// //         dispatch(updateTitle("Forecast"))
// //         dispatch(updateDescription("Your model has forecasted the future. Your analysis flow is safe and sound"))
// //         dispatch(updateButtonTitle({ title: "Save Flow & Forecast" }));
// //         return () => {
// //             dispatch(updateButtonTitle({ title: "Next Step" }));
// //         }
// //     }, [dispatch])

// //     useEffect(() => {
// //         const handleBeforeUnload = (event) => {
// //             // Ensure default behavior is prevented
// //             event.preventDefault();
// //             event.returnValue = ''; // Required for compatibility with certain browsers
// //             // Show custom modal
// //             setIsOpenSaveFlowDialog(true);
// //             setIsOpenRememberSaveFlowDialog(true);
// //             return ''; // Required for some browsers to prevent default behavior
// //         };

// //         const handleKeyDown = (event) => {
// //             if (event.key === 'F5' || (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'r')) {
// //                 event.preventDefault();
// //                 // Show custom modal
// //                 setIsOpenSaveFlowDialog(true);
// //                 setIsOpenRememberSaveFlowDialog(true);
// //             }
// //         };

// //         window.addEventListener('beforeunload', handleBeforeUnload);
// //         window.addEventListener('keydown', handleKeyDown);

// //         return () => {
// //             window.removeEventListener('beforeunload', handleBeforeUnload);
// //             window.removeEventListener('keydown', handleKeyDown);
// //         };
// //     }, []);

// //     const defaultScenario = "forecast";

// //     const hideRisk = allStepsData.models[0] === "autoreg" || allStepsData.models[0] === "sarima" || allStepsData.models[0] === "xgboost" || !isSinglePredictiveModel;

// //     const updateScenenarios = async () => {
// //         const { data: scens } = await axiosFastAPI.get(apiEndpoints.scenarios);
// //         setScenarios(scens.map((scene, index) => ({ name: scene.name, key: scene.id, value: scene.name, label: scene.name, index: index })));
// //         if (scens.length > 0) {
// //             const initialScenario = { name: scens[0].name, key: scens[0].id, value: scens[0].name, label: scens[0].name, index: 0 };
// //             scenarioForm.setValue("scenarios", [initialScenario]);
// //             // seriesChartData.selectScenarios([initialScenario.value]);
// //         }

// //         const url = `${apiEndpoints.timeseriesForecast}?flow_id=${flowId}`;
// //         for (const s of scens) {
// //             if (s.id !== defaultScenario) {
// //                 const { data } = await axiosFastAPI.post(url, { scenario: s.id });
// //                 const { charts } = data;
// //                 const { ...modelsCharts } = charts;
// //                 seriesChartData.pushScenario(s.name, Object.values(modelsCharts)[0]);
// //             }
// //         }
// //     };

// //     const setFullData = async () => {
// //         // await initialValues();
// //         if (!hideRisk) {
// //             await updateScenenarios();
// //         }
// //         setForeCastDataLoading(false);
// //     }


// //     useEffect(() => {
// //         const controller = new AbortController();

// //         setForeCastDataLoading(true);
// //         if (isFinalModelReady && seriesChartData) {
// //             setFullData();
// //         }
        
// //         if (allStepsData?.choosenFeatures) {
// //             setExtFeatures(allStepsData?.choosenFeatures);
// //         }
// //         // setForeCastDataLoading(false);
// //         return () => {
// //             setForeCastDataLoading(false);
// //             controller.abort()
// //         };
// //     }, [isFinalModelReady, seriesChartData])

// //     const openSaveFlowDialogHandler = () => {
// //         setIsOpenSaveFlowDialog(true);
// //     };

// //     const closeSaveFlowDialogHandler = (flowName) => {
// //         dispatch(saveStepData({ flow_name: flowName }));
// //         setIsOpenSaveFlowDialog(false);
// //         setIsOpenRememberSaveFlowDialog(false);

//     };

//     const onCloseSaveScenarioChanges = async () => {
//         if (!hideRisk) {
//             await updateScenenarios();
//         }
//         setIsOpenSaveScenarioChanges(false);
//         setIsDatatoReview(false);
//     }

//     const onChangeTargetCol = (selected) => {
//         setChoosenTargetcol(selected);
//         seriesChartData?.selectChartData(selected, [defaultScenario]);
//     }

//     return (
//         <div>
//             <SaveFlowDialog
//                 isOpen={isOpenSaveFlowDialog}
//                 onClose={closeSaveFlowDialogHandler}
//                 isRememberToSaveFlowDialog={isOpenRememberSaveFlowDialog}
//                 forecastUrl={forecastUrl}
//             />
//             <SaveScenarioChange
//                 onClose={onCloseSaveScenarioChanges}
//             />
//             {foreCastDataLoading ? (
//                 <div className="flex flex-col mt-2 justify-center items-center">
//                     <DotLottieReact
//                         data={ChartAnimation}
//                         background="transparent"
//                         speed="1"
//                         direction="1"
//                         loop
//                         controls
//                         autoplay
//                         className="w-52 h-52"
//                     />
//                     <p className="mt-1 text-color-primary font-semibold font-nunito">{`This might take a few minutes, please don't close your browser.`}</p>
//                 </div>
//             ) : (
//                 <>
//                     {!hideRisk && (
//                         <div className="flex items-center gap-x-2">
//                             <div className="mr-7 ml-5">
//                                 <p className="font-nunito font-bold">Scenario</p>
//                             </div>

// //                             <div className="flex gap-x-2">
// //                                 <div className="mr-2">
// //                                     <Form {...scenarioForm}>
// //                                         <form>
// //                                             <FormField
// //                                                 control={scenarioForm.control}
// //                                                 name="scenarios"
// //                                                 render={({ field }) => (
// //                                                     <FormItem className="font-nunito">
// //                                                         <FormControl>
// //                                                             <MultipleSelector
// //                                                                 className="bg-white border-slate-300"
// //                                                                 value={field.value}
// //                                                                 badgeClassName={"bg-green-500"}
// //                                                                 badgecloaseClassName={"bg-black-500"}
// //                                                                 onChange={(values) => {
// //                                                                     field.onChange(values);
// //                                                                     setScenarios((prev) => prev.map((data) => ({ ...data, disable: false })));
// //                                                                     scenarioForm.setValue("scenarios", values);
// //                                                                     const s = values.map((v) => v.value);
// //                                                                     seriesChartData.selectScenarios(choosenTargetCol, s);
// //                                                                 }}
// //                                                                 options={scenarios}
// //                                                                 placeholder="Select an option"
// //                                                                 emptyIndicator={
// //                                                                     <p className="text-center text-lg leading-10 text-white bg-green-500">
// //                                                                         no results found.
// //                                                                     </p>
// //                                                                 }
// //                                                             />
// //                                                         </FormControl>
// //                                                         <FormMessage />
// //                                                     </FormItem>
// //                                                 )}
// //                                             />
// //                                         </form>
// //                                     </Form>

// //                                 </div>

//                                 <div>
//                                     <Button onClick={() => setActiveTab("1")} type="button" className="font-nunito group text-white bg-slate-900 hover:bg-slate-200 hover:text-slate-700 flex gap-2 font-bold items-center text-xs">
//                                         <CirclePlus className="text-white group-hover:text-slate-700" />
//                                         Create New Scenario
//                                     </Button>
//                                 </div>


//                             </div>
//                         </div>
//                     )}
//                     {!isSinglePredictiveModel && (
//                         <div className="px-6 py-4">
//                             <TargetWidget availableTargetCols={modalData.availableTargetCols} setChoosenTargetcol={onChangeTargetCol} />
//                         </div>)}
//                     {seriesChartData && seriesChartData?.chartData ? (
//                         <>
//                             <div className="font-nunito">
//                                 <div className="flex items-center mb-4 justify-end">
//                                     <ul className="flex p-0 m-0 items-center gap-6">
//                                         <li className="flex items-center gap-2 text-slate-600 text-sm">
//                                             <span className="block h-2 w-2 border-2 border-solid border-blue-600 rounded-full bg-white"></span>
//                                             Actual <strong>{choosenTargetCol}</strong>data
//                                         </li>
//                                         {seriesChartData.scenariosColors[choosenTargetCol].map((model, index) => (
//                                             <li className="flex items-center gap-2 text-slate-600 text-sm" key={`modal-${index}`}>
//                                                 <span className={`block h-3 w-3 border-4 border-solid rounded-full bg-white`}
//                                                     style={{
//                                                         // "borderColor": seriesChartData.colors[model].border
//                                                         "borderColor": model.color
//                                                     }}></span>
//                                                 {model.scenario}
//                                             </li>
//                                         ))}
//                                     </ul>
//                                 </div>
//                                 <div className="bg-white mb-6 py-8 px-4 rounded">
//                                     {seriesChartData.chartData && seriesChartData.layout && <DynamicPlot
//                                         data={seriesChartData.chartData}
//                                         layout={seriesChartData.layout}
//                                     />
//                                     }
//                                 </div>
//                                 <div>
//                                     <div
//                                         className="flex justify-between gap-4 mt-4 bg-slate-50 py-1 px-6 rounded-br-lg rounded-bl-lg cursor-pointer"
//                                         onClick={toggleShowChart}>
//                                         <div className="font-nunito text-slate-900 flex items-center" >
//                                             Forecast
//                                         </div>
//                                         <span className="flex items-center text-slate-400 ml-2">
//                                             {showChart ? <ChevronUpIcon /> : <ChevronDownIcon />}
//                                         </span>
//                                     </div>
//                                     {showChart && seriesChartData?.dataTable && (
//                                         <>
//                                             {extFeatures && (allStepsData?.models[0] === "sarimaX" || allStepsData?.models[0] === "autoregX") && (
//                                                 <>
//                                                     <h4 className="w-full md:w-4/5 text-lg xl:text-lg sm:text-base text-slate-400 font-nunito font-semibold max-w-[887px] p-1">
//                                                         Selected External Features
//                                                     </h4>
//                                                     <div className="flex flex-wrap max-w-screen">
//                                                         {extFeatures.map((feature, index) => (
//                                                             <div key={index} className="flex m-1 items-center w-max p-2 radio-lg border border-black bg-slate-50">
//                                                                 {toTitleCase(feature)}
//                                                             </div>
//                                                         ))}
//                                                     </div>
//                                                 </>
//                                             )}
//                                             <div
//                                                 className="ag-theme-quartz mt-2" // applying the grid theme
//                                                 style={{ height: 335 }}
//                                             >
//                                                 <AgGridReact
//                                                     rowData={seriesChartData?.fullDataTable?.[choosenTargetCol]}
//                                                     ref={gridRef}
//                                                     columnDefs={seriesChartData?.colDefs}
//                                                 />
//                                             </div>
//                                         </>
//                                     )}
//                                 </div>
//                             </div>
//                         </>
//                     ) : <>
//                         <div className="flex justify-center items-center h-full flex-col">
//                             <ExclamationCircleIcon className="mx-auto mb-2 text-color-primary w-12 h-12" />
//                             <p className="font-semibold font-nunito">No data found!</p>
//                         </div>
//                     </>}
//                 </>
//             )}
//         </div>
//     );
// };

// // export default ForeCast;
