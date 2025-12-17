// import { useState, useEffect, useMemo, useRef, useCallback } from "react";
// import dynamic from "next/dynamic";

// import { CircleAlertIcon } from "lucide-react";
// import { useToast } from "../../../../hooks";
// import { toTitleCase } from "@/utilities/parsers";
// import { AgGridReact } from "ag-grid-react";
// import { DotLottieReact } from '@lottiefiles/dotlottie-react';
// import ChartAnimation from "@/components/animations/Evaluation.json";
// import TargetWidget from "@/components/composed/senna/TargetWidget";


// import { pollService } from "@/utilities/polling";
// import { runAggDatasetAnalysis } from "@/services/senna/mlFlow/aggDataset";
// import { useMLFlowContext } from "@/contexts/mlFlow/store";
// import { algorithmPollingResult, algorithmResponse } from "@/types/senna/datasets";
// import { updateMLFlow } from "@/services/senna/mlFlow/mlFlowServices";

// const DynamicPlot = dynamic(import("@/components/composed/Plot"), {
//   ssr: false,
// });

// const CorrelationsDemo = () => {
//   const featuresTableRef = useRef(null);
//   const [formLoading, setFormLoading] = useState(false);


//   const { state, nextButtonHandler } = useMLFlowContext();
//   const { mlFlow, extraParams } = state;
//   const isSinglePredictiveModel = useMemo(() => mlFlow.analysis_sub_type === "single-line", [mlFlow]);
//   const allTargetCols = useMemo(() => extraParams?.availableTargetCols || [], [extraParams]);
//   const [choosenTargetCol, setChoosenTargetcol] = useState(allTargetCols[0]);
//   const [allFeaturesNames, setAllFeaturesNames] = useState<Record<string, string[]>>({});
//   const [allFeaturesNames, setAllFeaturesNames] = useState<Record<string, string[]>>({});
//   const [choosenFeatureName, setChoosenFeatureName] = useState<string>("");
//   const [featuresChart, setFeaturesChart] = useState<Record<string, any>>({});
//   const [featuresChart, setFeaturesChart] = useState<Record<string, any>>({});
//   const { toast } = useToast();

//   const [featuresTable, setFeaturesTable] = useState<Record<string, any>>({});
//   const [featuresTable, setFeaturesTable] = useState<Record<string, any>>({});
//   const [importanceScore, setImportanceScore] = useState(0);

//   const [loadCorrPercent, setLoadPercent] = useState(0);
//   const [nImp, setnImp] = useState(10);


//   const [choosenFeatures, setChoosenFeatures] = useState<string[]>([]);
//   const [choosenFeatures, setChoosenFeatures] = useState<string[]>([]);

//   const runImportance = async () => {
//     const pollingResult = await pollService<algorithmPollingResult, algorithmResponse>(
//       () => runAggDatasetAnalysis('importance_ezml', { datasets: [] }),
//       {
//         interval: 5000,
//         maxAttempts: 60,
//     const pollingResult = await pollService<algorithmPollingResult, algorithmResponse>(
//       () => runAggDatasetAnalysis('importance_ezml', { datasets: [] }),
//       {
//         interval: 5000,
//         maxAttempts: 60,

//         onProgress: (progress) => {
//           // setLoadPercent(progress?.loading_percent || 0);
//           setLoadPercent(0);
//         },

//         isSuccess: (algoResponse) => {
//           return algoResponse.loading_percent >= 100;
//         },
//         isSuccess: (algoResponse) => {
//           return algoResponse.loading_percent >= 100;
//         },

//         isFailure: (algoResponse) => {
//           return algoResponse.is_broken;
//         },
//         isFailure: (algoResponse) => {
//           return algoResponse.is_broken;
//         },

//         extractResult: (algoResponse) => {
//           return algoResponse.result;
//         }
//       }
//     );
//         extractResult: (algoResponse) => {
//           return algoResponse.result;
//         }
//       }
//     );

//     const algoResponse = pollingResult.result;
//     return algoResponse;
//   };
//     const algoResponse = pollingResult.result;
//     return algoResponse;
//   };

//   useEffect(() => {
//     const loadImportance = async () => {
//       setFormLoading(true);
//       try {
//         const importance = await runImportance();
//         setFeaturesChart(importance.result.data.raw);
//         setFeaturesTable(importance.result.data.aggregations);
//       } catch {
//         // handle error if needed
//       } finally {
//         setFormLoading(false);
//       }
//     };

//     loadImportance();
//   }, []);

//   const handleChangeImp = (event: React.ChangeEvent<HTMLInputElement>) => {
//     setnImp(Number(event.target.value));
//   const handleChangeImp = (event: React.ChangeEvent<HTMLInputElement>) => {
//     setnImp(Number(event.target.value));
//   }

//   const updateN = (opt: string) => {
//     if (opt === "add") {
//       if (nImp > 19) {
//         setnImp(20);
//       } else {
//         setnImp(nImp + 1);
//       }
//     } else if (nImp < 2) {
//       setnImp(1);
//     } else {
//       setnImp(nImp - 1);
//     }
//   };

//   const onSubmit = async () => {
//     updateMLFlow({
//       id: mlFlow.id,
//       computed: {
//         ...mlFlow.computed,
//         choosenFeatures: choosenFeatures
//       }
//     });
//     nextButtonHandler();
//     return;
//   };

//   const formattedLoadCorrPercent = !Number.isNaN(loadCorrPercent) ? loadCorrPercent.toFixed(1) : '';

//   const onSelectionFeature = useCallback(() => {
//     const selectedRows = featuresTableRef.current?.api?.getSelectedRows?.() ?? [];
//     const features_name = selectedRows.map((feat: any) => feat.feature);
//     setChoosenFeatures(features_name);
//   }, []);


//   const onClickFeature = (params: any) => (
//   const onClickFeature = (params: any) => (
//     <div onClick={() => {
//       setChoosenFeatureName(params.data.feature);
//       setImportanceScore(params.data.score);

//     }}
//       className="flex items-center cursor-pointer">
//       {`${toTitleCase(params.getValue())}`}
//     </div>
//   );

//   const onClickScore = (params: any) => (
//   const onClickScore = (params: any) => (
//     <div onClick={() => {
//       // console.log("params", params);
//       setChoosenFeatureName(params.data.feature);
//       setImportanceScore(params.data.score);

//     }}
//       className="flex items-center cursor-pointer justify-center">
//       {params.getValue()}
//     </div>
//   );

//   const onClickSource = (params: any) => (
//   const onClickSource = (params: any) => (
//     <div onClick={() => {
//       // console.log("params", params.data.feature);
//       setChoosenFeatureName(params.data.feature);
//       setImportanceScore(params.data.score);
//     }}
//       className="flex items-center cursor-pointer">
//       {`${params.getValue().toUpperCase()}`}
//     </div>
//   );

//   const rowSelection = useMemo(() => {
//     return {
//       mode: 'multiRow'
//     };
//   }, []);



//   const selectionColumnDef = useMemo(() => {
//     return {
//       sortable: false,
//       width: 170,
//       maxWidth: 200,
//       suppressHeaderMenuButton: false,
//       pinned: 'right' as const,
//       headerClass: 'ag-grid-green bg-green-50 text-green-900',
//       headerName: 'Keep for Model',
//     };
//   }, []);

//   const FeaturesTableDef = [
//     {
//       headerName: 'Feature Name (and lag)',
//       headerClass: 'ag-grid-green bg-green-50 text-green-900',
//       headerTooltip: 'Feature Name (and lag)',
//       field: 'feature',
//       sortable: true,
//       flex: 1,
//       minWidth: 600,
//       width: 800,
//       cellRenderer: onClickFeature
//     },
//     {
//       headerName: 'Score',
//       headerClass: 'ag-grid-green bg-green-50 text-green-900',
//       headerTooltip: 'Score',
//       field: 'score',
//       sortable: true,
//       flex: 1,
//       cellStyle: { textAlign: 'center' },
//       cellRenderer: onClickScore,
//     },
//     {
//       headerName: 'Source',
//       headerClass: 'ag-grid-green bg-green-50 text-green-900',
//       headerTooltip: 'Source',
//       field: 'source',
//       sortable: true,
//       flex: 1,
//       cellRenderer: onClickSource
//     }
//   ]

//   const extraColumnsSingleLine: ConcatArray<{ headerName: string; headerClass: string; headerTooltip: string; field: string; sortable: boolean; flex: number; minWidth: number; width: number; cellRenderer: (params: any) => JSX.Element; cellStyle?: undefined; } | { headerName: string; headerClass: string; headerTooltip: string; field: string; sortable: boolean; flex: number; cellStyle: { textAlign: string; }; cellRenderer: (params: any) => JSX.Element; minWidth?: undefined; width?: undefined; } | { headerName: string; headerClass: string; headerTooltip: string; field: string; sortable: boolean; flex: number; cellRenderer: (params: any) => JSX.Element; minWidth?: undefined; width?: undefined; cellStyle?: undefined; }> = []

//   const dataSliced = useMemo(() => {
//     if (featuresTable[choosenTargetCol]) {
//       return featuresTable[choosenTargetCol].slice(0, nImp);
//     }
//     return [];
//   }, [nImp, featuresTable, choosenTargetCol])

//   useEffect(() => {
//     if (allFeaturesNames[choosenTargetCol]) {
//       // console.log("features", allFeaturesNames[choosenTargetCol][0])
//       setChoosenFeatureName(allFeaturesNames[choosenTargetCol][0]);
//     }
//   }, [allFeaturesNames, choosenTargetCol]);

//   const TableComponent = useMemo(() => {
//     return (
//       isSinglePredictiveModel ? (
//         <AgGridReact
//           columnDefs={FeaturesTableDef.concat(extraColumnsSingleLine)}
//           rowData={dataSliced}
//           ref={featuresTableRef}
//           rowSelection={rowSelection}
//           selectionColumnDef={selectionColumnDef}
//           onSelectionChanged={onSelectionFeature}
//         />
//       ) : (
//         <AgGridReact
//           columnDefs={FeaturesTableDef}
//           rowData={dataSliced}
//           ref={featuresTableRef}
//         />
//       )

//     )
//   }, [isSinglePredictiveModel, featuresTable, choosenTargetCol, choosenFeatures, dataSliced]);

//   useEffect(() => {
//     if (!featuresTable || !allTargetCols) return;
//     const allFeatures = new Set();
//     allTargetCols.forEach((targetCol: string | number) => {
//       featuresTable[targetCol]?.forEach((feat: { feature: unknown; }) => allFeatures.add(feat.feature));
//     });
//   }, [featuresTable, allTargetCols]);

//   const chartLayout = useMemo(() => {
//     return {
//       xaxis: {
//         tickfont: {
//           family: 'Inter',
//           size: 14,
//           color: '#08272C',
//         },
//         fixedrange: false,
//         linecolor: '#12111C5C',
//       },
//       yaxis: {
//         tickfont: {
//           family: 'Inter',
//           size: 14,
//           color: '#1352BF'
//         },
//         fixedrange: false,
//         linecolor: '#12111C5C',
//       },
//       yaxis2: {
//         tickfont: {
//           family: 'Inter',
//           size: 14,
//           color: '#4a9a64'
//         },
//         overlaying: 'y',
//         side: 'right',
//         fixedrange: false,
//         showgrid: false,
//         linecolor: '#12111C5C',
//       },
//       hoverlabel: {
//         bgcolor: '#ffffff',
//         font: {
//           family: 'Inter',
//           size: 14,
//           color: '#092556', 
//         },
//       },
//       margin: {
//         b: 30,
//         l: 80,
//         r: 80,
//         t: 50
//       }
//     }
//   }, []);

//   const chartData = useMemo(() => [], [])


//   return (
//     <div>
//       {formLoading ? (
//         <div className="flex flex-col mt-2 justify-center items-center">
//           <DotLottieReact
//             data={ChartAnimation}
//             // background="transparent"
//             // background="transparent"
//             speed={1}
//             // direction="1"
//             // direction="1"
//             loop
//             // controls
//             // controls
//             autoplay
//             className="w-52 h-52"
//           />
//           <p className="mt-1 text-color-primary font-semibold font-nunito">{`This might take a few minutes, please don't close your browser.`}</p>
//           {loadCorrPercent ? (
//             <>
//               <br />
//               <br />
//               <p className="mt-1 text-color-primary font-semibold font-nunito">
//                 Loading {formattedLoadCorrPercent}%
//               </p>
//             </>
//           ) : (<></>)}
//         </div>
//       ) : featuresTable ? (
//         <>
//           <div className="flex items-center mb-5">
//             <div className="w-4/5">
//               <h4 className="text-slate-900 font-semibold font-nunito text-xl">
//                 {isSinglePredictiveModel ? (
//                   <>SENNA evaluated <b>13,562</b> internal and external features to identify the <b>top {nImp}</b> most relevant to <b>{choosenTargetCol}</b></>
//                 ) : (
//                   <>SENNA evaluated <b>13,562</b> internal and external features across <b>{nImp}</b> series to identify those most relevant to each series. Below are the top features for each series.</>
//                 )}
//                 {/* SENNA evaluated <b>13,562</b> external and internal features against each series to find the <b>{totalFeatures}</b>  features that best fit your model. Below are the top <b>20</b> features that best fit with <b>{choosenTargetCol}</b> */}
//               </h4>
//             </div>
//             <div className="flex w-1/5 px-2">
//               <div className="ml-3">
//                 <p className="font-nunito text-center font-semibold">Importance</p>
//                 <div className="flex border bg-white rounded-sm">
//                   <input type="number" name="nImp" id="nImp" value={nImp} onChange={handleChangeImp} min="1" max="20" step="1" className="border-none outline-none px-2 py-1" />
//                   <div onClick={() => { updateN("add") }} className="flex items-center justify-center px-2 cursor-pointer hover:bg-gray-100">
//                     +
//                   </div>
//                   <div onClick={() => { updateN("") }} className="flex items-center justify-center px-2 cursor-pointer hover:bg-gray-100">
//                     -
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//           {!isSinglePredictiveModel && <div className="px-6 py-4"><TargetWidget availableTargetCols={allTargetCols} setChoosenTargetcol={setChoosenTargetcol} /></div>}
//           <div className="flex justify-between items-center mb-4">
//             {(
//             {(
//               <div className="w-full font-nunito flex flex-col items-center justify-center text-center mb-3">
//                 <div className="flex justify-center w-1/2">
//                   <div className="w-1/2">
//                     <p className="text-slate-500 font-semibold">Importance Type</p>
//                     {/* <p className="text-slate-900">{chartData.importanceType}</p> */}
//                     <p className="text-slate-900">Correlation</p>
//                   </div>
//                   <div className="w-1/2">
//                     <p className="text-slate-500 font-semibold">Importance Score</p>
//                     <p className="text-slate-900">{importanceScore}</p>
//                   </div>
//                 </div>
//                 <DynamicPlot
//                   data={chartData}
//                   layout={chartLayout}
//                   data={chartData}
//                   layout={chartLayout}
//                   className="mt-2"
//                 />
//               </div>
//             )}
//           </div>
//           <div className="headermessage mb-6">
//             <div className="mb-6">
//               <div className="ag-theme-quartz mt-4" style={{ height: 515 }}>
//                 {TableComponent}
//               </div>
//             </div>
//             <div className="mb-6">
//               <div className="ag-theme-quartz mt-4" style={{ height: 515 }}>
//                 {TableComponent}
//               </div>
//             </div>
//           </div>
//         </>
//       ) : (
//         <>
//           <div className="flex justify-center items-center h-full flex-col">
//             <CircleAlertIcon className="mx-auto mb-2 text-color-primary w-12 h-12" />
//             <CircleAlertIcon className="mx-auto mb-2 text-color-primary w-12 h-12" />
//             <p className="font-semibold font-nunito">Theres no chart data available.</p>
//           </div>
//         </>
//       )
//       }
//     </div >
//   );
// };

