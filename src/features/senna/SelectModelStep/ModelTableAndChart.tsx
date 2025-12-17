// import { useState, useRef, useEffect, useCallback, useMemo } from "react";
// import dynamic from "next/dynamic";
// import { toTitleCase } from "@/utilities/parsers";
// import { modelColdefs } from "./definitions";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../ui/Tabs";
// import { AgGridReact } from "ag-grid-react";

// const DynamicPlot = dynamic(import("@/components/forms/Plot"), {
//     ssr: false,
// });

// const ModelTabsData = ({
//     tablesModel,
//     choosenTargetCol,
//     seriesChartData,
//     modelSelected,
//     chartTargetCols,
//     metricsTableData,
//     extFeatures,
//     choosenModelsChart,
//     modelsDefs,
//     setTargetCols = () => { },

// }) => {
//     const gridRef = useRef(null);
//     const [tabOpen, setTabOpen] = useState("0");

//     const tableModel = useMemo(() => {
//         let modelData = {};
//         if (tablesModel && tablesModel[choosenTargetCol] && choosenModelsChart) {
//             const filteredModel = tablesModel[choosenTargetCol].filter((model) => model.modelName === choosenModelsChart[0])[0];
//             modelData = filteredModel?.data || {};
//         }
//         return modelData;
//     }, [choosenTargetCol, modelSelected, choosenModelsChart]);

//     const selectedExtFeatures = useMemo(() => {
//         if (choosenModelsChart  && choosenModelsChart[0] === "sarimaX" || choosenModelsChart[0] === "autoregX" || choosenModelsChart[0] === "LGBMX") {
//             return extFeatures;
//         } else {
//             return [];
//         }
//     }, [choosenTargetCol, choosenModelsChart, extFeatures]);

//     const ActualPredictions = () => {
//         return (
//             <div className="">
//                 <div className="font-nunito">
//                     <div className="flex flex-col mb-4">
//                         <h6 className="text-slate-900 font-semibold text-lg">Actual vs Predictions</h6>
//                         <p className="text-slate-400 text-sm max-w-[627px] mb-6">
//                             This comparison shows the real sales figures (Actual) for {choosenTargetCol} plotted against the sales predictions made by the {modelSelected?.[0] || "No model selected"} models.
//                         </p>
//                     </div>
//                     <div className="w-full flex flex-row gap-4">
//                         <div>
//                             <p className="font-bold text-sm text-slate-900 font-nunito">Overall Evaluation</p>
//                             <p>{choosenModelsChart[0]}</p>
//                         </div>
//                         <div>
//                             <p className="font-bold text-sm text-slate-900 font-nunito">Target Column</p>
//                             <p>{chartTargetCols[0]}</p>
//                         </div>
//                     </div>
//                     <div>

//                     </div>
//                     <div className="flex items-center mb-4 justify-end">
//                         <ul className="flex p-0 m-0 items-center gap-6">
//                             <li className="flex items-center gap-2 text-slate-600 text-sm">
//                                 <span className="block h-3 w-3 border-4 border-solid border-blue-600 rounded-full bg-white"></span>
//                                 Actual
//                             </li>
//                             {seriesChartData?.chartData && choosenModelsChart && (
//                                 choosenModelsChart.map((model, index) => (
//                                     <li className="flex items-center gap-2 text-slate-600 text-sm" key={`modal-${index}`}>
//                                         <span className={`block h-3 w-3 border-4 border-solid rounded-full bg-white`}
//                                             style={{
//                                                 "borderColor": seriesChartData.colors[model].border
//                                             }}></span>
//                                         {model}
//                                     </li>
//                                 ))
//                             )
//                             }
//                         </ul>
//                     </div>
//                     <div className="bg-white mb-6 py-8 px-4 rounded">
//                         {seriesChartData?.chartData && (
//                             <DynamicPlot
//                                 data={seriesChartData.chartData}
//                                 layout={seriesChartData.layout}
//                             />
//                         )}
//                     </div>
//                 </div>
//             </div>
//         );
//     };

//     return (<>
//         <Tabs defaultValue={tabOpen} key={tabOpen} className="mt-7">
//             <TabsList className="mb-4 border-b-[1px] border-solid border-slate-200 bg-transparent w-3/5 justify-start h-auto">
//                 <TabsTrigger
//                     className={`${tabOpen === "0" ? "text-red-5" : "text-white"} data-[state=active]:text-green-700 data-[state=active]:font-bold data-[state=active]:bg-green-100  font-nunito bg-transparent text-slate-400 px-3 py-2 text-sm`}
//                     value="0"
//                     onClick={() => setTabOpen("0")}
//                 >
//                     Actual vs Predictions
//                 </TabsTrigger>
//                 <div className="relative group">
//                     <TabsTrigger
//                         className={`${tabOpen === "1" ? "text-red-5" : "text-white"} ${"data-[state=active]:text-green-700 data-[state=active]:font-bold data-[state=active]:bg-green-100"} font-nunito bg-transparent text-slate-400 px-3 py-2 text-sm`}
//                         value="1"
//                         onClick={() => setTabOpen("1")}
//                     >
//                         Model Deep Dive
//                     </TabsTrigger>
//                 </div>
//             </TabsList>
//             <TabsContent value="0"><ActualPredictions /></TabsContent>
//             {Object.keys(tableModel).length > 0 && (
//                 <TabsContent value="1">
//                     <>
//                     <h6 className="text-slate-900 font-semibold text-lg font-nunito mb-2">{modelSelected?.[0] || "No model selected"}</h6>
//                     {selectedExtFeatures.length > 0 && (
//                         <>
//                         <h4 className="w-full md:w-4/5 text-lg xl:text-lg sm:text-base text-slate-400 font-nunito font-semibold max-w-[887px] p-1">
//                             Selected External Features
//                         </h4>
//                         <div className="flex flex-wrap max-w-screen">
//                             {selectedExtFeatures.map((feature, index) => (
//                                 <div key={index} className="flex m-1 items-center w-max p-2 radio-lg border border-black bg-slate-50 font-nunito">
//                                     {toTitleCase(feature)}
//                                 </div>
//                             ))}
//                         </div>
//                     </>
//                     )}
                    
//                     <div
//                         className="ag-theme-quartz mt-2" // applying the grid theme
//                         style={{ height: 335 }}
//                     >
//                         <AgGridReact
//                             rowData={tableModel}
//                             ref={gridRef}
//                             columnDefs={modelColdefs}
//                         />
//                     </div>
//                     </>
//                 </TabsContent>
//             )}
//         </Tabs>
//     </>);
// };

// export default ModelTabsData;