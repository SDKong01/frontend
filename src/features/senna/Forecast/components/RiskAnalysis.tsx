// import { useRef, useState, useEffect, useCallback } from "react";
// import { useDataset } from "../../../../contexts";
// import { saveStepData, updateButtonTitle, updateDescription, updateTitle } from "../../../../contexts/actions/datasetActions";
// import { Form } from "../../../ui/Form";
// import { useForm } from "react-hook-form";
// import axiosFastAPI from "../../../../service/axios-fastAPI";
// import axios from "axios";
// import { AgGridReact } from "ag-grid-react";
// import { useToast, useToggle } from "../../../../hooks";
// import apiEndpoints from "../../../../constants/apiEndpoints";
// import { ChevronUpIcon, Undo2, Check, Pencil, Pen, RefreshCcw } from "lucide-react";
// import { LoadingCircle } from "../../../common";
// import { Input } from "../../../ui/Input";
// import { Checkbox } from "../../../ui/Checkbox";
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../ui/Select";
// // import RefreshIcon from "@heroicons/react/outline";
// import { Button } from "../../../ui/Button";
// import { FeaturePredictionChart } from "../../../../lib/chartsLib";
// import { toTitleCase } from "../../../../lib/parsersLib";
// import ChangeScenarioName from "./Dialogs/ChangeScenarioName";
// import * as d3 from "d3";
// import ChartAnimation from "@/components/animations/Chart.json";
// import { DotLottieReact } from '@lottiefiles/dotlottie-react';
// import SaveScenarioChange from "./Dialogs/SaveScenarioDialog";
// import { Trash2 } from "lucide-react";
// import { useAppContext } from "./context";
// import { v4 as uuidv4 } from 'uuid';

// // const provideRandomScenarioNames = () => {
// //     const uuid = uuidv4();
// //     const name = `newScenario-${uuid.slice(0, 6)}`;
// //     const scenario_id = `newScenario${uuid.slice(0, 6)}`;
// //     return { id: scenario_id, name: name };
// // };

// // class PrevStateQueue {
// //     constructor() {
// //         this.queue = [];
// //         this.undoAvailble = false;
// //     }

// //     length() {
// //         return this.queue.length;
// //     }

// //     push(data) {
// //         const dataCopy = data.slice();
// //         if (this.queue.length > 0 && JSON.stringify(this.queue[this.queue.length - 1]) === JSON.stringify(data)) {
// //             return;
// //         }
// //         if (this.queue.length >= 4) {
// //             this.queue.shift();
// //         }
// //         this.queue.push(dataCopy);
// //         if (this.queue.length > 1) {
// //             this.undoAvailble = true;
// //         }
// //     }

// //     get() {
// //         let result = null;
// //         switch (this.queue.length) {
// //             case 1:
// //                 result = this.queue[0];
// //                 this.undoAvailble = true;
// //                 break;
// //             case 2:
// //                 this.queue.pop()
// //                 result = this.queue[0];
// //                 this.undoAvailble = false;
// //                 break;
// //             case 3:
// //                 this.queue.pop();
// //                 result = this.queue.pop();
// //                 this.undoAvailble = false;
// //                 break;
// //             case 4:
// //                 this.queue.pop();
// //                 result = this.queue.pop();
// //                 break;
// //             default:
// //                 result = null;
// //                 break;
// //         }
// //         return result;
// //     }

// //     reset() {
// //         this.queue = [];
// //     }
// // };

// // const RiskAnalysis = ({ setActiveTab, activeTab }) => {
// //     const gridRef = useRef(null);
// //     const dinamycPlotRef1 = useRef(null);
// //     const defaultScenario = "forecast";

// //     const [scenarios, setScenarios] = useState([]);

// //     const [foreCastDataLoading, setForeCastDataLoading] = useState(true);

//     // Dialog
//     const [isChangeNameFlowDialog, setIsChangeNameFlowDialog] = useState(false);
//     const [showChangeScenarioName, setShowChangeScenarioName] = useState(false);
//     const {
//         setIsOpenSaveScenarioChanges,
//         setInForecast,
//         AvgChangeDict,
//         setAvgChangeDict,
//         setChoosenScenarioName,
//         setFeaturesColDefs,
//         setFeaturesTableData,
//         setIsDatatoReview,
//         prevState,
//         setPrevState
//     } = useAppContext();

//     const { allStepsData, dispatch, childFormRef } = useDataset();
//     const { availableFeatures, flowId } = allStepsData;
//     const [chossenScenario, setChoosenScenario] = useState({ id: defaultScenario, name: defaultScenario });
//     const [desiredScenario, setDesiredScenario] = useState(null);
//     const [resetData, setResetData] = useState(false);

//     const [featuresData, setFeaturesData] = useState(null);
//     const [choosenFeature, setChoosenFeature] = useState(0);
//     const [choosenFeatureName, setChoosenFeatureName] = useState(availableFeatures[0] || "");
//     const [pointsChoosen, setPointsChoosen] = useState([]);
//     const [isForecastLoading, setIsForecastLoading] = useState(false);
//     const [isChangingScenario, setIsChaningScenario] = useState(false);

// //     const { toast } = useToast();

// //     const form = useForm();


// //     useEffect(() => {
// //         const getScene = async () => {
// //             const { data } = await axiosFastAPI.get(apiEndpoints.scenarios);
// //             setScenarios(data);
// //         }
// //         getScene();
// //     }, [isChangeNameFlowDialog, featuresData]);

//     useEffect(() => {
//         if (chossenScenario?.name !== defaultScenario) {
//             setIsOpenSaveScenarioChanges(true);
//         }
//         if (prevState) {
//             prevState.reset();
//         }
//     }, [activeTab]);

//     useEffect(() => {
//         dispatch(updateTitle("Forecast"))
//         dispatch(updateDescription("Your model has forecasted the future. Your analysis flow is safe and sound"))
//         dispatch(updateButtonTitle({ title: "Save Scenario and Run Forecast" }));
//         return () => {
//             dispatch(updateButtonTitle({ title: "Save Scenario and Run Forecast" }));
//         }
//     }, [dispatch])

// //     useEffect(() => {
// //         setInForecast(false);
// //         dispatch(saveStepData({ finalModelLoaded: true }))
// //     }, []);

// //     const [originalFeatureData, setOriginalFeatureData] = useState([]);

// //     useEffect(() => {
// //         const controller = new AbortController();
// //         const viewModelsResult = async () => {
// //             try {
// //                 const { data } = await axiosFastAPI.post(apiEndpoints.getFeaturesForecast, { scenario: defaultScenario })
// //                 const feats = new FeaturePredictionChart(
// //                     allStepsData?.selectedParams?.params?.date_col,
// //                     data,
// //                     availableFeatures
// //                 )
// //                 feats.setOriginalData();
                
// //                 setOriginalFeatureData(feats)
// //             } catch (error) {
// //                 console.log("error", error)
// //                 // Check if the request was canceled
// //                 if (!axios.isCancel(error)) {
// //                     toast({
// //                         title: "Error fetching results",
// //                         type: 'error'
// //                     });
// //                     setForeCastDataLoading(false);
// //                 }
// //             }
// //         };
// //         viewModelsResult();
// //         return () => {
// //             controller.abort()
// //         };

// //     }, []);

// //     const [tableData, setTableData] = useState([]);

// //     useEffect(() => {
// //         // Create a cancel token source
// //         const controller = new AbortController();
// //         const viewModelsResult = async () => {
// //             setForeCastDataLoading(true);
// //             try {
// //                 const { data } = await axiosFastAPI.post(apiEndpoints.getFeaturesForecast, { scenario: chossenScenario.id })
// //                 const feats = new FeaturePredictionChart(
// //                     allStepsData?.selectedParams?.params?.date_col,
// //                     data,
// //                     availableFeatures
// //                 )
// //                 setFeaturesData(feats)
// //                 setForeCastDataLoading(false);
// //             } catch (error) {
// //                 console.log("error", error)
// //                 // Check if the request was canceled 
// //                 if (!axios.isCancel(error)) {
// //                     toast({
// //                         title: "Error fetching results",
// //                         type: 'error'
// //                     });
// //                     setForeCastDataLoading(false);
// //                 }
// //             }
// //         };
// //         viewModelsResult();

// //         return () => {
// //             controller.abort()
// //         };
// //     }, [chossenScenario, resetData]);

// //     useEffect(() => {
// //         if (!featuresData || !originalFeatureData || !originalFeatureData.originalData) return;
// //         const data = [];
// //         const dateCol = allStepsData?.selectedParams?.params?.date_col;
// //         featuresData.data.map((d, index) => {
// //             const isChoosen = pointsChoosen.some(point => point[dateCol] === d[dateCol]);
// //             const temp = {
// //                 ...d,
// //                 ...originalFeatureData.originalData[index],
// //                 index: index,
// //                 isChoosen: isChoosen,
// //             };
// //             const tempNoDots = Object.fromEntries(
// //                 Object.entries(temp).map(([key, value]) => [key.replace(/\./g, ""), value])
// //             );
// //             data.push(tempNoDots);
// //         });
// //         setTableData(data);
// //         if (!prevState) {
// //             const prev = new PrevStateQueue();
// //             prev.push(featuresData.data);
// //             setPrevState(prev);
// //         } else {
// //             prevState.push(featuresData.data);
// //         }
// //         // if (prevState && prevState.length() > 1) {
// //         // }

// //     }, [featuresData, pointsChoosen])

// //     const [forecastedData, setForecastedData] = useState([]);

// //     useEffect(() => {
// //         const fetchData = async () => {
// //             const forecastWindow = allStepsData?.selectedParams?.params?.forecast_window;
// //             const originalColDate = allStepsData?.selectedParams?.params?.date_col
// //             const dateCol = `_${originalColDate}`;
// //             const targetCol = allStepsData?.selectedParams?.params?.target_col;
// //             const { data } = await axiosFastAPI.post(apiEndpoints.timeseriesForecast, { scenario: chossenScenario.id });
// //             const { ...models_charts } = data.charts;
// //             const modelsChartsValues = Object.values(models_charts)[0];
// //             const forecatedData = modelsChartsValues.map((d) => {
// //                 return {
// //                     [dateCol]: new Date(d[originalColDate]),
// //                     [targetCol]: d[targetCol],
// //                 }
// //             }
// //             ).slice(-forecastWindow);
// //             setForecastedData(forecatedData);
// //         };

// //         const getDifferentData = () => {
// //             if (!featuresData || !originalFeatureData || !originalFeatureData?.dynamicChartData || !originalFeatureData?.dynamicChartData?.length) return [];
// //             const originalData = originalFeatureData?.dynamicChartData || [];
// //             const modifiedData = featuresData?.dynamicChartData || [];
// //             const diffPoints = [];
// //             const diffPointsDict = {};

// //             modifiedData.map((d, index) => {
// //                 const temp = {};

// //                 Object.entries(d).forEach(([key, value]) => {
// //                     if (originalData[index][key] !== value) {
// //                         temp['Calendar Date'] = d['Calendar Date'];
// //                         temp[key] = value;
// //                         temp[`_${key}`] = originalData[index][key];


// //                         const featDict = diffPointsDict[key] || [];
// //                         featDict.push({
// //                             'Calendar Date': d['Calendar Date'],
// //                             [`${key}`]: value,
// //                             [`_${key}`]: originalData[index][key],
// //                         })
// //                         diffPointsDict[key] = featDict;
// //                     }
// //                 });
// //                 diffPoints.push(temp);
// //             });
// //             return diffPointsDict;
// //         }

// //         const difData = getDifferentData();

// //         setIsForecastLoading(true);
// //         fetchData();
// //         setIsForecastLoading(false);
// //         setChoosenScenarioName(chossenScenario?.name);
// //         setFeaturesColDefs(featuresData?.colDefs);
// //         setFeaturesTableData(difData);

// //     }, [chossenScenario, featuresData]);


//     const onChangeScenario = (e) => {
//         const e_dict = scenarios.find(scenario => scenario.name === e);
//         if (prevState && prevState.queue.length > 1) {
//             setIsChaningScenario(true);
//             setIsOpenSaveScenarioChanges(true);
//             setDesiredScenario(e_dict);
//         } else {
//             setChoosenScenario(e_dict);
//         }

// //         if (prevState) {
// //             prevState.reset();
// //         }
// //     };

// //     useEffect(() => {
// //         if (prevState && prevState.queue.length > 1) {
// //             setIsDatatoReview(true);
// //         }
// //         if (chossenScenario?.name !== defaultScenario) {
// //             setIsDatatoReview(true);
// //         }

// //     }, [prevState, chossenScenario])

// //     const [dataToEdit, setDataToEdit] = useState([]);
// //     const [isInputRequired, setIsInputRequired] = useState(false);

// //     const applyInflation = async (factor) => {
// //         const data = featuresData.data;
// //         if (!pointsChoosen.length) {
// //             const index = 0;
// //             for (const p of originalFeatureData.data) {
// //                 const original = p[choosenFeatureName]
// //                 const newValue = original * factor;
// //                 data[index] = { ...data[index], [choosenFeatureName]: newValue }
// //                 index++;
// //             }
// //         }

// //         for (const p of pointsChoosen) {
// //             const original = originalFeatureData.data[p.index][choosenFeatureName]
// //             const newValue = original * factor;
// //             data[p.index] = { ...data[p.index], [choosenFeatureName]: newValue }
// //         }
// //         return data;
// //     }

// //     const onReloadButton = async (e, featName) => {
// //         e.preventDefault();

// //         const factor = e.target.elements.factor.valueAsNumber / 100;
// //         const typeInflation = e.target.elements.typeInflation.value;

// //         let url = apiEndpoints.inflateFeatures
// //         let params = {
// //             "feature": featName,
// //             "factor": factor,
// //             "deflate": true
// //         }
// //         switch (typeInflation) {
// //             case "inflation":
// //                 url = apiEndpoints.manualAdjustFeatures
// //                 params = await applyInflation((1 + factor));
// //                 break;
// //             case "deflation":
// //                 url = apiEndpoints.manualAdjustFeatures
// //                 params = await applyInflation((1 - factor));
// //                 break;
// //             case "manual":
// //                 url = apiEndpoints.manualAdjustFeatures
// //                 params = dataToEdit
// //                 setIsInputRequired(false);
// //         }
// //         setPointsChoosen([]);
// //         const { data } = await axiosFastAPI.post(url, params)

// //         const feats = new FeaturePredictionChart(
// //             allStepsData?.selectedParams?.params?.date_col,
// //             data,
// //             availableFeatures
// //         )

// //         setFeaturesData(feats);
// //         const scenario = chossenScenario.id !== defaultScenario ? chossenScenario : provideRandomScenarioNames()
// //         await axiosFastAPI.post(apiEndpoints.saveScenario, {
// //             name: scenario.name,
// //         })
// //         setChoosenScenario(scenario);
// //         dispatch(saveStepData({ showScenario1: true }))
// //     };

// //     useEffect(() => {
// //         const fetchData = async () => {
// //             if (dataToEdit.length === 0) return;
// //             const scenario = chossenScenario.id !== defaultScenario ? chossenScenario : provideRandomScenarioNames()
// //             await axiosFastAPI.post(apiEndpoints.manualAdjustFeatures, dataToEdit);
// //             await axiosFastAPI.post(apiEndpoints.saveScenario, {
// //                 name: scenario.name,
// //             });
// //             setChoosenScenario(scenario);
// //         };
// //         fetchData();
// //     }, [dataToEdit]);

// //     const undoChanges = () => {
// //         const data = prevState.get();

// //         setPrevState(prevState);
// //         if (data) {
// //             const feats = new FeaturePredictionChart(
// //                 allStepsData?.selectedParams?.params?.date_col,
// //                 data,
// //                 availableFeatures
// //             )
// //             setFeaturesData(feats);
// //             setDataToEdit(data);
// //         }
// //     };

// //     const onSubmit = () => {
// //         if (chossenScenario?.name === defaultScenario) {
// //             setActiveTab("0");
// //         } else {
// //             setIsOpenSaveScenarioChanges(true);
// //         }
// //         if (prevState) {
// //             prevState.reset();
// //         }
// //     };

// //     const setBoolenaInput = (e) => {
// //         switch (e) {
// //             case "inflation":
// //                 setIsInputRequired(true);
// //                 break;
// //             case "deflation":
// //                 setIsInputRequired(true);
// //                 break;
// //             case "manual":
// //                 setIsInputRequired(false);
// //         }
// //     }

// //     const updateArray = (newObj, featName, features) => {
// //         const updatedArr = features;
// //         const itemIndex = updatedArr.findIndex(item => item["Calendar Date"] === newObj["Calendar Date"]);

// //         if (itemIndex > -1) {
// //             updatedArr[itemIndex] = { ...updatedArr[itemIndex], ...newObj };
// //         } else {
// //             updatedArr.push(newObj);
// //         }
// //         return updatedArr;
// //     };

// //     const dateRenderer = useCallback((params) => {
// //         const colDate = allStepsData?.selectedParams?.params?.date_col;
// //         const row = tableData.find(point => point[colDate] === params.value);
// //         let isSelected = false;
// //         if (row && row.isChoosen) {
// //             isSelected = true;
// //         }
// //         return (
// //             <div
// //                 style={{
// //                     backgroundColor: isSelected ? 'blue' : 'white',
// //                     color: isSelected ? 'white' : 'black', // Cambiar el color del texto para mejor visibilidad
// //                     padding: '10px', // Puedes agregar más estilos según sea necesario
// //                     borderRadius: '4px' // Ejemplo de borde redondeado
// //                 }}
// //                 key={params.value}
// //             >
// //                 {params.value}
// //             </div>
// //         );
// //     }, [tableData, pointsChoosen]);

// //     const onCellValueChanged = useCallback((event, featName, features) => {
// //         const col = event.colDef.headerName;

// //         if (col === "New Scenario") {
// //             const newItem = { [`${featName}`]: event.data[featName.replace(/\./g, "")], "Calendar Date": event.data["Calendar Date"] }
// //             const newArr = updateArray(newItem, featName, features);
// //             const feats = new FeaturePredictionChart(
// //                 allStepsData?.selectedParams?.params?.date_col,
// //                 newArr,
// //                 availableFeatures
// //             )
// //             setFeaturesData(feats)
// //             setDataToEdit(newArr);
// //         } else if (col === "Change Factor") {
// //             const percent = (1 + (event.data[featName.replace(/\./g, "")]) / 100);
// //             const newItem = {
// //                 [`${featName}`]: (event.data[`_${featName.replace(/\./g, "")}`] * percent),
// //                 "Calendar Date": event.data["Calendar Date"]
// //             }
// //             const newArr = updateArray(newItem, featName, features);
// //             const feats = new FeaturePredictionChart(
// //                 allStepsData?.selectedParams?.params?.date_col,
// //                 newArr,
// //                 availableFeatures
// //             )
// //             setFeaturesData(feats)
// //             setDataToEdit(newArr);
// //         } else {
// //             return;
// //         }

// //     }, []);

// //     const onCellDragged = (value, calendarDate) => {
// //         const newItem = {
// //             [`${choosenFeatureName}`]: value,
// //             "Calendar Date": calendarDate.toISOString().slice(0, 7)
// //         };
// //         const newArr = updateArray(newItem, choosenFeatureName, featuresData?.data);
// //         const feats = new FeaturePredictionChart(
// //             allStepsData?.selectedParams?.params?.date_col,
// //             newArr,
// //             availableFeatures,
// //             dateRenderer
// //         )
// //         setFeaturesData(feats)
// //         setDataToEdit(newArr);
// //     };

// //     const onClickChangeName = async (id) => {
// //         const e_dict = scenarios.find(scenario => scenario.id === id);
// //         setChoosenScenario(e_dict);
// //         setShowChangeScenarioName(true);
// //         // setIsChangeNameFlowDialog(!isChangeNameFlowDialog);
// //         // setChoosenScenario({name: defaultScenario, id: defaultScenario});
// //     };

// //     const onClickDelete = async (id) => {
// //         await axiosFastAPI.delete(`${apiEndpoints.scenarios}/?scenario_id=${id}`);
// //         setIsChangeNameFlowDialog(!isChangeNameFlowDialog);
// //         setChoosenScenario({ name: defaultScenario, id: defaultScenario });
// //     };

// //     const events = [
// //         {
// //             "name": "Increase",
// //             "key": "inflation",
// //             "description": "Compute an inflation on data, using a factor (%)",
// //         },
// //         {
// //             "name": "Decrease",
// //             "key": "deflation",
// //             "description": "Compute a negative inflation on data, using a factor (%)",
// //         },
// //     ]

// //     const donutStyles = {
// //         fill: "white",
// //         stroke: "#2563EB",
// //         "stroke-width": 4,
// //         r: 8
// //     };

// //     function applyStyles(selection, styles) {
// //         selection.each(function () {
// //             const element = d3.select(this);
// //             const originalStyles = {};

// //             Object.keys(styles).forEach(key => {
// //                 originalStyles[key] = element.attr(key);
// //                 element.attr(key, styles[key]);
// //             });

// //             element.attr("data-original-styles", JSON.stringify(originalStyles));
// //         });
// //     }

// //     function applyDonut(event, d) {
// //         if (pointsChoosen.includes(d)) {
// //             d.call(applyStyles, donutStyles);
// //         }
// //     }

// //     function removeStyles(selection) {
// //         selection.each(function () {
// //             const element = d3.select(this);
// //             const originalStyles = JSON.parse(element.attr("data-original-styles"));

// //             Object.keys(originalStyles).forEach(key => {
// //                 element.attr(key, originalStyles[key]);
// //             });

// //             element.attr("data-original-styles", null);
// //         });
// //     }


// //     const drag = (chartData, Oindex, dyValue) => {
// //         let dragLine, gradientRect;

// //         function dragstarted() {
// //             const svgElement = d3.select(dinamycPlotRef1.current)


// //             const defs = svgElement.append("defs");
// //             const gradient = defs.append("linearGradient")
// //                 .attr("id", "blue-gradient")
// //                 .attr("x1", "0%")
// //                 .attr("y1", "0%")
// //                 .attr("x2", "0%")
// //                 .attr("y2", "100%");

// //             gradient.append("stop")
// //                 .attr("offset", "0%")
// //                 .attr("stop-color", "white")
// //                 .attr("stop-opacity", 0.7);

// //             gradient.append("stop")
// //                 .attr("offset", "50%")
// //                 .attr("stop-color", "#60a5fa")
// //                 .attr("stop-opacity", 0.7);

// //             gradient.append("stop")
// //                 .attr("offset", "100%")
// //                 .attr("stop-color", "white")
// //                 .attr("stop-opacity", 0.7);

// //             const xMiddle = +d3.select(this).attr("cx") - +d3.select(this).attr("r")

// //             dragLine = svgElement.append("rect")
// //                 .attr("x", xMiddle - 12)
// //                 .attr("y", 5)
// //                 .attr("width", (d3.select(this).attr("r") * 2) + 24)
// //                 .attr("height", "95%")
// //                 .attr("fill", "none")
// //                 .attr("stroke", "#2563eb")
// //                 .attr("stroke-width", 0.3)
// //                 .attr("rx", 18)
// //                 .attr("ry", 18);

// //             gradientRect = svgElement.append("rect")
// //                 .attr("x", xMiddle - 10)
// //                 .attr("y", d3.select(this).attr("cy") - 45)
// //                 .attr("width", (+d3.select(this).attr("r") * 2) + 20)
// //                 .attr("height", "75")
// //                 .attr("fill", "url(#blue-gradient)")
// //                 .attr("stroke", "none")
// //                 .attr("rx", 11)
// //                 .attr("rx", 11);

// //             d3.select(this).call(applyStyles, donutStyles);
// //             d3.select(this.parentNode).raise();
// //         }

// //         function dragged(event, d) {
// //             const newColFeat = (d.newColFeat || d[choosenFeatureName]) - event.dy / dyValue;
// //             d.newColFeat = newColFeat;
// //             d3.select(this).attr("cy", d.y = event.y);
// //             gradientRect.attr("y", d.y - 45);

// //         }

// //         function dragended(event, d) {
// //             d3.select(this).attr("filter", null);
// //             if (d.newColFeat && d["_Calendar Date"]) {
// //                 onCellDragged(d.newColFeat, d["_Calendar Date"]);
// //                 setPointsChoosen([]);
// //             }
// //             if (!d.newColFeat) {
// //                 setPointsChoosen(prevPoints => {
// //                     if (prevPoints.includes(d)) {
// //                         return prevPoints.filter(point => point !== d);
// //                     } else {
// //                         return [...prevPoints, d];
// //                     }
// //                 });
// //             }


// //             dragLine.remove()
// //             gradientRect.remove();
// //             d3.select(this).call(removeStyles);
// //         }

// //         return d3.drag()
// //             .on("start", dragstarted)
// //             .on("drag", dragged)
// //             .on("end", dragended);
// //     }

// //     function formatValue(value) {
// //         if (!value) return "N/A";
// //         return value.toLocaleString("en", {
// //             minimumFractionDigits: 2,
// //             maximumFractionDigits: 2
// //         });
// //     }

// //     function formatDate(date) {
// //         return date.toLocaleString("en", {
// //             month: "short",
// //             day: "numeric",
// //             year: "numeric",
// //             timeZone: "UTC"
// //         });
// //     }

// //     const [showOriginalData, setShowOriginalData] = useState(false);
// //     const [showForecastedData, setShowForecastedData] = useState(false);

// //     function clicked(event, d) {
// //         if (event.defaultPrevented) return; // dragged

// //         d3.select(this).transition()
// //             .attr("fill", "black")
// //             .transition()
// //             .attr("fill", d3.schemeCategory10[d.index % 10]);
// //     }



// //     useEffect(() => {
// //         if (featuresData && originalFeatureData && originalFeatureData?.dynamicChartData) {
// //             const colFeat = choosenFeatureName;
// //             const colDate = featuresData.dinamicPlotCalendarDate;
// //             const chartData = featuresData.dynamicChartData;
// //             const targetCol = allStepsData?.selectedParams?.params?.target_col;

// //             const originalData = originalFeatureData?.dynamicChartData;

// //             const diffPoints = []

// //             chartData.map((d, index) => {
// //                 if (originalData[index][colFeat] !== d[colFeat]) {
// //                     diffPoints.push(d)
// //                 }
// //             });

// //             const width = 1000;
// //             const height = 500;
// //             const margin = { top: 20, right: 50, bottom: 20, left: 50 };

// //             const colFeatValues = chartData.map(d => d[colFeat]);
// //             const forecastedValues = forecastedData.map(d => d[targetCol]).slice(-colFeatValues.length-1);
// //             let minColFeat = Math.min(...colFeatValues);
// //             let maxColFeat = Math.max(...colFeatValues);

// //             const forecastedMin = Math.min(...forecastedValues);
// //             const forecastedMax = Math.max(...forecastedValues);

// //             if (showOriginalData) {
// //                 const originalFeats = originalData.map(d => d[colFeat]);
// //                 minColFeat = Math.min(...originalFeats, minColFeat);
// //                 maxColFeat = Math.max(...originalFeats, maxColFeat);
// //             }

// //             let yMin = minColFeat;
// //             let yMax = maxColFeat;

// //             if (yMin === yMax) {
// //                 yMin = yMin - 1;
// //                 yMax = yMax + 1;
// //             }

// //             const x = d3.scaleUtc()
// //                 .domain(d3.extent(chartData, d => d[colDate]))
// //                 .range([margin.left, width - margin.right]);

// //             const xDomain = x.domain();
// //             const xMargin = (xDomain[1] - xDomain[0]) * 0.05;

// //             x.domain([new Date(xDomain[0].getTime() - xMargin), new Date(xDomain[1].getTime() + xMargin)]);

// //             const y = d3.scaleLinear()
// //                 .domain([yMin, yMax])
// //                 .range([height - margin.bottom, margin.top]);

// //             const forecastedY = d3.scaleLinear()
// //                 .domain([forecastedMin, forecastedMax])
// //                 .range([height - margin.bottom, margin.top]);

// //             const yDomain = y.domain();
// //             const yMargin = (yDomain[1] - yDomain[0]) * 0.05;
// //             y.domain([yDomain[0] - yMargin, yDomain[1] + yMargin]);

// //             const forecastedYDomain = forecastedY.domain();
// //             const forecastedYMargin = (forecastedYDomain[1] - forecastedYDomain[0]) * 0.05;
// //             forecastedY.domain([forecastedYDomain[0] - forecastedYMargin, forecastedYDomain[1] + forecastedYMargin]);

// //             const dyValue = (height - margin.top - margin.bottom) / (y.domain()[1] - y.domain()[0]);

// //             const line = d3.line()
// //                 .x(d => x(d[colDate]))
// //                 .y(d => y(d[colFeat]));

// //             const forecastedLine = d3.line()
// //                 .x(d => x(d[colDate]))
// //                 .y(d => forecastedY(d[targetCol]));

// //             function size(text, path) {
// //                 const { y, width: w, height: h } = text.node().getBBox();
// //                 text.attr("transform", `translate(${-w / 2},${15 - y})`);
// //                 path.attr("d", `M${-w / 2 - 10},5H-5l5,-5l5,5H${w / 2 + 10}v${h + 20}h-${w + 20}z`);
// //             }

// //             const bisect = d3.bisector(d => d[colDate]).center;
// //             function pointermoved(event) {
// //                 const i = bisect(chartData, x.invert(d3.pointer(event)[0]));
// //                 tooltip.style("display", null);
// //                 tooltip.attr("transform", `translate(${x(chartData[i][colDate])},${y(chartData[i][colFeat]) + 10})`);

// //                 const path = tooltip.selectAll("path")
// //                     .data([,])
// //                     .join("path")
// //                     .attr("fill", "white")
// //                     .attr("filter", "url(#tooltip-shadow)")
// //                     .attr("rx", 20)
// //                     .attr("ry", 20);

// //                 const text = tooltip.selectAll("text")
// //                     .data([,])
// //                     .join("text")
// //                     .call(text => text
// //                         .selectAll("tspan")
// //                         .data([formatDate(chartData[i][colDate]), formatValue(chartData[i][colFeat])])
// //                         .join("tspan")
// //                         .attr("x", 0)
// //                         .attr("y", (_, i) => `${i * 1.1}em`)
// //                         .attr("font-weight", (_, i) => i ? null : "bold")
// //                         .attr("style", "font-family: 'Nunito', sans-serif;")
// //                         .text(d => d));

// //                 size(text, path);
// //             }

// //             function pointerleft() {
// //                 tooltip.style("display", "none");
// //             }

// //             const svgElement = d3.select(dinamycPlotRef1.current)
// //                 .style("-webkit-tap-highlight-color", "transparent")
// //                 .style("overflow", "visible")
// //                 .on("pointerenter pointermove", pointermoved)
// //                 .on("pointerleave", pointerleft)
// //                 .on("click", () => { setPointsChoosen([]) });

// //             svgElement.selectAll("*").remove();

// //             svgElement
// //                 .attr("width", width)
// //                 .attr("height", height)
// //                 .attr("viewBox", [0, 0, width, height])
// //                 .attr("style", "max-width: 100%; height: auto;");

// //             svgElement.append("rect")
// //                 .attr("width", "100%")
// //                 .attr("height", "100%")
// //                 .attr("fill", "white");

// //             // Eje X
// //             svgElement.append("g")
// //                 .attr("transform", `translate(0,${height - margin.bottom})`)
// //                 .call(d3.axisBottom(x).ticks(width / 200))
// //                 .call(g => g.select(".tick line").attr("stroke", "gray"))
// //                 .call(g => g.selectAll(".tick text").attr("fill", "gray").style("font-size", "14px"))
// //                 .call(g => g.select(".domain").attr("stroke", "gray"));

// //             // Eje Y
// //             svgElement.append("g")
// //                 .attr("transform", `translate(${margin.left},0)`)
// //                 .call(d3.axisLeft(y).tickValues(d3.ticks(...y.domain(), 5)).tickFormat(d => d))
// //                 .call(g => g.select(".domain").attr("stroke", "gray"))
// //                 .call(g => g.selectAll(".tick text").attr("fill", "gray").style("font-size", "14px"))
// //                 .call(g => g.selectAll(".tick line").clone()
// //                     .attr("x2", width - margin.left - margin.right)
// //                     .attr("stroke-opacity", 0.1))
// //                 .call(g => g.select(".tick:last-of-type text").clone()
// //                     .attr("x", 1)
// //                     .attr("text-anchor", "start")
// //                     .attr("font-weight", "bold")
// //                     .attr("fill", "gray")
// //                     .style("font-size", "14px"));

// //             if (showForecastedData) {
// //                 // Eje Y
// //                 svgElement.append("g")
// //                     .attr("transform", `translate(${width - margin.right},0)`)
// //                     .call(d3.axisRight(forecastedY).tickValues(d3.ticks(...forecastedY.domain(), 5)).tickFormat(d => d))
// //                     .call(g => g.select(".domain").attr("stroke", "#22c55e"))
// //                     .call(g => g.selectAll(".tick line").attr("stroke", "#22c55e"))
// //                     .call(g => g.selectAll(".tick text").attr("fill", "#22c55e").style("font-size", "12px"))
// //                     .call(g => g.select(".tick:last-of-type text").clone()
// //                         .attr("x", -1)
// //                         .attr("text-anchor", "end")
// //                         .attr("font-weight", "bold")
// //                         .attr("fill", "#22c55e")
// //                         .style("font-size", "12px"));

// //                 svgElement.append("g")
// //                     .attr("stroke-width", 1)
// //                     .attr("stroke-linejoin", "round")
// //                     .attr("stroke-linecap", "round")
// //                     .selectAll()
// //                     .data([forecastedData])
// //                     .join("path")
// //                     .attr("stroke", "#22c55e")
// //                     .attr("fill", "none")
// //                     .attr("stroke-dasharray", "5,5")
// //                     .attr("d", forecastedLine);

// //                 svgElement.append("g")
// //                     .selectAll("circle")
// //                     .data(forecastedData)
// //                     .enter()
// //                     .append("circle")
// //                     .attr("cx", d => x(d[colDate]))
// //                     .attr("cy", d => forecastedY(d[targetCol]))
// //                     .attr("r", 4)
// //                     .attr("fill", "#22c55e");
// //             }

// //             svgElement.append("g")
// //                 .attr("stroke-width", 1.5)
// //                 .attr("stroke-linejoin", "round")
// //                 .attr("stroke-linecap", "round")
// //                 .selectAll()
// //                 .data([chartData])
// //                 .join("path")
// //                 .attr("stroke", "#2563EB")
// //                 .attr("stroe-width", 4)
// //                 .attr("fill", "none")
// //                 .attr("stroke-dasharray", "5,5")
// //                 .attr("d", line);

// //             if (showOriginalData) {
// //                 svgElement.append("g")
// //                     .attr("stroke-width", 1)
// //                     .attr("stroke-linejoin", "round")
// //                     .attr("stroke-linecap", "round")
// //                     .selectAll()
// //                     .data([originalData])
// //                     .join("path")
// //                     .attr("stroke", "orange")
// //                     .attr("fill", "none")
// //                     .attr("stroke-dasharray", "5,5")
// //                     .attr("d", line);

// //                 svgElement.append("g")
// //                     .selectAll("circle")
// //                     .data(originalData)
// //                     .enter()
// //                     .append("circle")
// //                     .attr("cx", d => x(d[colDate]))
// //                     .attr("cy", d => y(d[colFeat]))
// //                     .attr("r", 4)
// //                     .attr("fill", "orange");
// //             }

// //             svgElement.append("g")
// //                 .selectAll("circle")
// //                 .data(chartData)
// //                 .enter()
// //                 .append("circle")
// //                 .attr("cx", d => x(d[colDate]))
// //                 .attr("cy", d => y(d[colFeat]))
// //                 .attr("r", d => pointsChoosen.includes(d) ? 8 : 6)
// //                 .attr("fill", d => pointsChoosen.includes(d) ? "white" : "#9CA3AF")
// //                 .attr("stroke", d => pointsChoosen.includes(d) ? "#2563EB" : "none")
// //                 .attr("stroke-width", 4)
// //                 .call(drag(chartData, choosenFeature, dyValue))
// //                 .call(applyDonut)
// //                 .on("click", clicked);
// //             // .on("click", pointerleft);


// //             svgElement.append("g")
// //                 .selectAll("circle")
// //                 .data(diffPoints)
// //                 .enter()
// //                 .append("circle")
// //                 .attr("cx", d => x(d[colDate]))
// //                 .attr("cy", d => y(d[colFeat]))
// //                 .attr("r", d => pointsChoosen.includes(d) ? 8 : 5)
// //                 .attr("fill", d => pointsChoosen.includes(d) ? "white" : "#2563EB")
// //                 .attr("stroke", d => pointsChoosen.includes(d) ? "#2563EB" : "none")
// //                 .attr("stroke-width", 4)
// //                 .call(drag(chartData, choosenFeature, dyValue))
// //                 .on("click", clicked)
// //                 .on("click", pointerleft)
// //                 .raise();

// //             svgElement.append("defs").append("filter")
// //                 .attr("id", "tooltip-shadow")
// //                 .append("feDropShadow")
// //                 .attr("dx", 2)
// //                 .attr("dy", 2)
// //                 .attr("stdDeviation", 2)
// //                 .attr("flood-color", "rgba(0, 0, 0, 0.5)");

// //             const tooltip = svgElement.append("g");
// //         }


// //     }, [featuresData, choosenFeature, showForecastedData, choosenFeatureName, showOriginalData, pointsChoosen, forecastedData]);

// //     const [AvgChange, setAvgChange] = useState(0);

// //     useEffect(() => {
// //         if (!featuresData || !originalFeatureData) return;
// //         if (!featuresData.data || !originalFeatureData.data) return;

// //         const data = featuresData.data;
// //         const originalData = originalFeatureData.data;
// //         let avgChange = 0;
// //         // let count = 0;
// //         for (let i = 0; i < data.length; i++) {
// //             const original = originalData[i][choosenFeatureName];
// //             const current = data[i][choosenFeatureName];
// //             if (original !== current) {
// //                 avgChange += (current - original) / original;
// //                 // count++;
// //             }
// //         }
// //         setAvgChangeDict({ ...AvgChangeDict, [choosenFeatureName]: avgChange / data.length });
// //         setAvgChange(avgChange / data.length);
// //     }, [featuresData, originalFeatureData, choosenFeatureName]);

// //     const onCloseChangeScenarioDialog = () => {
// //         setShowChangeScenarioName(false);
// //         setIsChangeNameFlowDialog(!isChangeNameFlowDialog);
// //         setChoosenScenario({ id: defaultScenario, name: defaultScenario });
// //         if (prevState) {
// //             prevState.reset();
// //         }
// //     }

// //     const onCloseSaveScenarioChanges = () => {
// //         setIsOpenSaveScenarioChanges(false);
// //         setIsDatatoReview(false);
// //         if (!isChangingScenario) {
// //             setActiveTab("0");
// //         } else {
// //             setIsChangeNameFlowDialog(!isChangeNameFlowDialog);
// //             setChoosenScenario(desiredScenario || { name: defaultScenario, id: defaultScenario });
// //             setDesiredScenario(null);
// //         }
// //         setIsChaningScenario(false);
// //     }

// //     return (
// //         <div>
// //             {/* <SaveFlowDialog
// //                 isOpen={isOpenSaveFlowDialog}
// //                 onClose={closeSaveFlowDialogHandler}
// //                 isRememberToSaveFlowDialog={isOpenRememberSaveFlowDialog}
// //             /> */}
// //             <ChangeScenarioName
// //                 isOpen={showChangeScenarioName}
// //                 onClose={onCloseChangeScenarioDialog}
// //                 scenearioName={chossenScenario.name}
// //             />
// //             <SaveScenarioChange
// //                 onClose={onCloseSaveScenarioChanges}
// //             />
// //             <Form {...form}>
// //                 <form onSubmit={form.handleSubmit(onSubmit)}>
// //                     <button className="hidden" type="submit" ref={childFormRef}>Save flow</button>
// //                 </form>
// //             </Form>
// //             {foreCastDataLoading ? (
// //                 <div className="flex flex-col mt-2 justify-center items-center">
// //                     <DotLottieReact
// //                         data={ChartAnimation}
// //                         background="transparent"
// //                         speed="1"
// //                         direction="1"
// //                         loop
// //                         controls
// //                         autoplay
// //                         className="w-52 h-52"
// //                     />
// //                     <p className="mt-1 text-color-primary font-semibold font-nunito">{`This might take a few minutes, please don't close your browser.`}</p>
// //                 </div>
// //             ) : (
// //                 <>
// //                     <div className="flex items-center gap-x-2 mb-5">
// //                         <div className="mr-7 ml-5">
// //                             <p className="font-nunito font-bold">Scenario</p>
// //                         </div>
// //                         <div className="mr-2">
// //                             <Select className="font-nunito" value={chossenScenario.name} onValueChange={onChangeScenario}>
// //                                 <SelectTrigger className="bg-white border-slate-300 placeholder:text-slate-400 shadow-none focus-visible:ring-0 focus:shadow-none focus:border-green-500 focus:ring-0 focus:ring-offset-0 font-nunito px-1 mr-2">
// //                                     <SelectValue placeholder="Select an option" />
// //                                 </SelectTrigger>
// //                                 <SelectContent className="font-nunito">
// //                                     {scenarios?.map((col, index) => (
// //                                         <div className="px-2 flex items-center" key={index}>
// //                                             <SelectItem className="font-nunito" value={col.name} key={col.id}>
// //                                                 {col.name}
// //                                             </SelectItem>
// //                                             {col.id !== defaultScenario && (
// //                                                 <>
// //                                                     <Pencil
// //                                                         onClick={() => onClickChangeName(col.id)}
// //                                                         className="text-slate-400 cursor-pointer hover:text-slate-600 px-1"
// //                                                     />
// //                                                     <Trash2
// //                                                         onClick={() => onClickDelete(col.id)}
// //                                                         className="text-slate-400 cursor-pointer hover:text-slate-600 px-1"
// //                                                     />
// //                                                 </>
// //                                             )}
// //                                         </div>
// //                                     ))}
// //                                 </SelectContent>
// //                             </Select>
// //                         </div>
// //                     </div>
// //                     <form onSubmit={(e => onReloadButton(e, choosenFeatureName))} className="flex items-center justify-between mt-3 mb-5">
// //                         <div className="flex items-center gap-x-2">
// //                             <div className="mr-7 ml-5">
// //                                 <p className="font-nunito font-bold">Event</p>
// //                             </div>
// //                             <div className="mr-2">
// //                                 <Select className="font-nunito px-5" name="typeInflation" required={true} onValueChange={setBoolenaInput}>
// //                                     <SelectTrigger className="bg-white border-slate-300 placeholder:text-slate-400 shadow-none focus-visible:ring-0 focus:shadow-none focus:border-green-500 focus:ring-0 focus:ring-offset-0 font-nunito px-1 mr-2">
// //                                         <SelectValue placeholder="Select an option" />
// //                                     </SelectTrigger>
// //                                     <SelectContent className="font-nunito">
// //                                         {events?.map((col) => (
// //                                             <SelectItem className="font-nunito" value={col?.key} key={col?.key}>{col?.name} - {col?.description}</SelectItem>
// //                                         ))}
// //                                     </SelectContent>
// //                                 </Select>
// //                             </div>
// //                             <div className="relative w-20">
// //                                 <Input
// //                                     className="bg-white border-slate-300 placeholder:text-slate-400 focus-visible:ring-0 focus:outline-primary focus:focus-visible:border-color-primary shadow-none focus-visible:ring-offset-0 pr-4"
// //                                     type="number"
// //                                     placeholder="2"
// //                                     // value={feat.value}
// //                                     name="factor"
// //                                     required={isInputRequired}
// //                                 />
// //                                 <span className="absolute inset-y-0 right-0 flex items-center pr-3">%</span>
// //                             </div>
// //                         </div>
// //                         <div className="flex gap-x-2">
// //                             <div>
// //                                 <Button
// //                                     onClick={() => { setChoosenScenario({ name: defaultScenario, id: defaultScenario }); setResetData(!resetData) }}
// //                                     type="button"
// //                                     className={`font-nunito group text-white ${chossenScenario.id !== defaultScenario ? 'bg-red' : 'bg-slate-200'} hover:bg-slate-200 hover:text-slate-700 flex gap-2 font-bold items-center text-xs`}>
// //                                     Reset Feature
// //                                     <RefreshCcw className="text-white group-hover:text-slate-700" />
// //                                 </Button>
// //                             </div>
// //                             <div>
// //                                 <Button
// //                                     onClick={undoChanges}
// //                                     type="button"
// //                                     className={`font-nunito group text-white ${prevState?.queue?.length > 1 ? 'bg-slate-900' : 'bg-slate-200'} hover:bg-slate-200 hover:text-slate-700 flex gap-2 font-bold items-center text-xs`}
// //                                 >
// //                                     Undo Change
// //                                     <Undo2 className="text-white group-hover:text-slate-700" />
// //                                 </Button>
// //                             </div>
// //                         </div>

// //                     </form>
// //                     <div className="flex items-center gap-x-8 mb-5 px-2">
// //                         <div className="flex items-center gap-x-2">
// //                             <Checkbox
// //                                 className="bg-orange-200 data-[state=checked]:bg-orange-500 border-orange-200"
// //                                 value={showOriginalData}
// //                                 onClick={() => setShowOriginalData(!showOriginalData)}

// //                             />
// //                             <p className="font-nunito">View original <strong>{choosenFeatureName}</strong> data</p>
// //                         </div>
// //                         <div className="flex items-center gap-x-2">
// //                             <Checkbox
// //                                 className="bg-green-200 data-[state=checked]:bg-green-500 border-green-200"
// //                                 value={showForecastedData}
// //                                 onClick={() => setShowForecastedData(!showForecastedData)}
// //                             />
// //                             <p className="font-nunito">View <strong>{allStepsData?.selectedParams?.params?.target_col}</strong> data</p>
// //                         </div>
// //                         {pointsChoosen.length > 0 && (
// //                             <div className="flex items-center gap-x-2 text-blue-600">
// //                                 <svg width="20" height="20">
// //                                     <circle cx="10" cy="10" r="8" stroke="#2563EB" strokeWidth="4" fill="none" />
// //                                 </svg>
// //                                 <p className="font-nunito"><strong>{pointsChoosen.length}</strong>  Data points selected</p>
// //                             </div>
// //                         )}
// //                         {isForecastLoading && (
// //                             <div className="flex items-center gap-x-2">
// //                                 <LoadingCircle color="#4ade80" />
// //                                 <p className="font-nunito"><strong>Loading</strong></p>
// //                             </div>
// //                         )}

// //                     </div>
// //                     <div className="flex bg-white">
// //                         <div>
// //                             <svg ref={dinamycPlotRef1} />
// //                         </div>
// //                         <div className="flex flex-col justify-center p-1">
// //                             <p className="font-nunito text-gray-600 font-semibold">
// //                                 Features
// //                             </p>
// //                             <div className=" h-[420px] overflow-y-auto">
// //                                 {availableFeatures.map((feat, index) => (
// //                                     <div key={index} className="py-1">
// //                                         <div
// //                                             onClick={() => { setChoosenFeature(index); setChoosenFeatureName(feat) }}
// //                                             className={`font-nunito rounded-lg p-3 cursor-pointer ${choosenFeature === index ? 'border-l-4 border-l-blue-500 bg-blue-50 text-blue-500 font-extrabold' : 'bg-white text-gray-600'}`}
// //                                         >
// //                                             {toTitleCase(feat)}
// //                                         </div>
// //                                     </div>
// //                                 ))}
// //                             </div>
// //                         </div>
// //                     </div>

// //                     <div>
// //                         {tableData && (
// //                             <div
// //                                 className="ag-theme-quartz mt-2" // applying the grid theme
// //                                 style={{ height: 335 }}
// //                             >
// //                                 <AgGridReact
// //                                     rowData={tableData}
// //                                     ref={gridRef}
// //                                     columnDefs={featuresData?.colDefs[choosenFeatureName]}
// //                                     onCellValueChanged={(e) => onCellValueChanged(e, choosenFeatureName, featuresData?.data, prevState)}
// //                                 />
// //                             </div>
// //                         )}
// //                         <div className="font-nunito right-0 flex justify-end text-green-600 font-bold">
// //                             <div className="p-2 border-[0.5px] border-slate-200 bg-green-100">
// //                                 <p>AVG Change </p>
// //                             </div>
// //                             <div className="p-2 border-[0.5px] border-slate-200 bg-green-50">
// //                                 <p>{isNaN(AvgChange) ? '0.00%' : (AvgChange * 100).toFixed(2) + '%'}</p>
// //                             </div>
// //                         </div>
// //                     </div>
// //                 </>
// //             )}
// //         </div>
// //     );
// // };

// // export default RiskAnalysis;
