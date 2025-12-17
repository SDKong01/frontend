// import { useEffect, useMemo, useState, MouseEvent } from "react";
// import { useDataset } from "../../../../contexts";
// import ForeCast from "./Forecast";
// import RiskAnalysis from "./RiskAnalysis";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/Tabs";
// import { AppProvider, useAppContext } from "./context";
// import apiEndpoints from "../../../../constants/apiEndpoints";
// import axiosFastAPI from "../../../../service/axios-fastAPI";
// import axios from "axios";
// import { saveStepData } from "../../../../contexts/actions/datasetActions";
// import { useToast } from "../../../../hooks";
// import { ScenariosChart } from "./Charts/ForecastChart";

// const DinamicTabsComponent = () => {
//   const { toast } = useToast();
//   const [activeTab, setActiveTab] = useState("0");
//   const { allStepsData, dispatch } = useDataset();
//   const { flowId } = allStepsData;
//   const modalData = useMemo(() => allStepsData, [allStepsData]);
//   const isSinglePredictiveModel = useMemo(() => modalData.predictiveModel === "single-line", []);
//   const { setSeriesChartData, setIsFinalModelReady } = useAppContext();

//   const hideRisk = allStepsData.models[0] === "autoreg" || allStepsData.models[0] === "sarima" || allStepsData.models[0] === "xgboost" || !isSinglePredictiveModel;

//   const onForecastClick = () => {
//     // console.log("onForecastClick");
//     // if (prevState) {
//     //   setIsOpenSaveScenarioChanges(true);
//     // }
//     setActiveTab("0");
//   }

//   const defaultScenario = "forecast";

//   const initialValues = async () => {
//     try {
//       const ts_url = `${apiEndpoints.timeseriesForecast}?flow_id=${flowId}`;
//       const { data } = await axiosFastAPI.post(ts_url, { scenario: defaultScenario });
//       dispatch(saveStepData({ availableFeatures: data?.features }));
//       const { original_data, ...models_charts } = data.charts;
//       const predict = new ScenariosChart(
//         allStepsData?.selectedParams?.params?.target_col,
//         allStepsData?.selectedParams?.params?.date_col,
//         original_data,
//         modalData.availableTargetCols
//       )

//       predict.pushScenario(defaultScenario, Object.values(models_charts)[0])
//       predict.selectChartData(modalData.availableTargetCols[0], [defaultScenario]);
//       setSeriesChartData(predict);
//       return predict
//     } catch (error) {
//       // Check if the request was canceled
//       if (!axios.isCancel(error)) {
//         console.log("error fetching reseriesChartDatasults", error);
//         toast({
//           title: "Error fetching results",
//           type: 'error'
//         });
//         // setForeCastDataLoading(false);
//       }
//     }
//   }

//   useEffect(() => {
//     setIsFinalModelReady(false);
//     const setFinalModel = async (timerId?: ReturnType<typeof setInterval>) => {
//       const url = `${apiEndpoints.finalmModel}?flow_id=${flowId}`;
//       const finalModelProcessing = await axiosFastAPI.post(url, { "model": allStepsData?.models })
//       if (!finalModelProcessing.data.is_ready) {
//         return
//       }
//       if (timerId) {
//         clearInterval(timerId);
//       }
//       await initialValues();
//     }
//     const intervalId = setInterval(() => {
//       setFinalModel(intervalId);
//     }, 15000);
//     setFinalModel(intervalId);
//     setIsFinalModelReady(true);
    
//     return () => {
//       clearInterval(intervalId);
//     }
//   }, []);


//   return (
//     <>
//       <Tabs defaultValue={activeTab} key={activeTab}>
//         <TabsList className="mb-4 border-b-[1px] border-solid border-slate-200 bg-transparent w-3/5 justify-start h-auto">
//           <TabsTrigger
//             className={`${activeTab === "0" ? "text-red-5" : "text-white"} data-[state=active]:text-green-700 data-[state=active]:font-bold data-[state=active]:bg-green-100  font-nunito bg-transparent text-slate-400 px-3 py-2 text-sm`}
//             value="0"
//             onClick={onForecastClick}
//           >
//             Forecast
//           </TabsTrigger>
//           <div className="relative group">
//             <TabsTrigger
//               className={`${activeTab === "1" ? "text-red-5" : "text-white"} ${hideRisk ? "cursor-not-allowed opacity-50" : "data-[state=active]:text-green-700 data-[state=active]:font-bold data-[state=active]:bg-green-100"} font-nunito bg-transparent text-slate-400 px-3 py-2 text-sm`}
//               value="1"
//               onClick={(e: MouseEvent<HTMLButtonElement>) => {
//                 if (hideRisk) {
//                   e.stopPropagation();
//                   e.preventDefault();
//                 } else {
//                   setActiveTab("1");
//                 }
//               }}
//               disabled={hideRisk}
//             >
//               Scenario Modeling
//             </TabsTrigger>
//             {hideRisk && <span className=" font-nunito absolute top-1/2 left-full transform -translate-y-1/2 ml-2 w-max px-2 py-1 bg-white text-black text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap font-semibold">
//               <p className="inline text-red-700">(!)</p> Scenario Modeling is not available in {isSinglePredictiveModel ? "univariate analysis" : "multiple line configuration"} 
//             </span>}
//           </div>
//         </TabsList>
//         <TabsContent value="0"><ForeCast setActiveTab={setActiveTab} /></TabsContent>
//         {!hideRisk && (
//           <TabsContent value="1">
//             <RiskAnalysis setActiveTab={setActiveTab} activeTab={activeTab} />
//           </TabsContent>
//         )}
//       </Tabs>
//     </>
//   )
// }

// const PredictPages = () => {
//   return (
//     <AppProvider>
//       <DinamicTabsComponent />
//     </AppProvider>
//   );
// };

// export default PredictPages;
