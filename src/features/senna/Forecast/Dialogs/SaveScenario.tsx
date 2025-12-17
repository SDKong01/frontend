// import React, { useMemo, useState, useRef } from 'react';
// import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../../ui/Dialog';
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../../ui/Select';
// import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from '../../../../ui/Form';
// import { Input } from '../../../../ui/Input';
// import { Button } from '../../../../ui/Button';
// import { useForm } from 'react-hook-form';
// import CongratsDialog from './CongratsDialog';
// import { useToast } from "../../../../../hooks";
// import axiosFastAPI from "../../../../../service/axios-fastAPI";
// import apiEndpoints from '../../../../../constants/apiEndpoints';
// import { AgGridReact } from "ag-grid-react";
// import { Pencil } from 'lucide-react';
// import { useAppContext } from '../context';
// import { useDataset } from '../../../../../contexts';

// const SaveScenarioChange = ({
//     onClose = () => { }
// }) => {
//     const { isOpenSaveScenarioChanges, AvgChangeDict, choosenScenarioName, featuresColDefs, featuresTableData } = useAppContext();
//     const { allStepsData } = useDataset();
//     const { availableFeatures } = allStepsData;
//     const features = availableFeatures;
//     const scenarioName = choosenScenarioName;
//     const { toast } = useToast();
//     const gridRef = useRef(null);
//     const [scenario, setScenario] = useState(null);
//     const [choosenFeatureName, setChoosenFeatureName] = useState(features && features[0] ? features[0] : "");
//     const [isOpenCongratsDialog, setIsOpenCongratsDialog] = useState(false);
//     const [isSavingFlow, setIsSavingFlow] = useState(false);
//     const [isScenarioEditable, setIsScenarioEditable] = useState(false);

//     const flowForm = useForm({
//     });

//     const closeCongratsDialog = () => {
//         setIsOpenCongratsDialog(false)
//     };

//     const flowSaveHandler = async () => {
//         setIsSavingFlow(true);
//         if (scenario !== null && scenario !== scenarioName) {
//             await axiosFastAPI.delete(`${apiEndpoints.scenarios}?scenario_id=${scenarioName}`).then(() => {
//                 console.log('Deleted')
//             }).catch(error => {
//                 console.log(error)
//             }
//             )

//         }
//         await axiosFastAPI.post(apiEndpoints.saveScenario, {
//             name: scenario || scenarioName,
//         }).then(() => {
//             onClose();
//         }).catch(error => {
//             toast({
//                 title: `Error Saving Flow!`,
//                 type: 'error'
//             });
//             console.error(error);
//         }).finally(() => {
//             setIsSavingFlow(false);
//         })
//     };


//     const getCleanData = (data, name) => {
//         const objData = data[name];
//         if (!objData) return [];
//         const cleanedData = objData.map((item) =>
//             Object.fromEntries(
//             Object.entries(item).map(([key, value]) => [key.replace(/\./g, ""), value])
//             )
//         );
//         return cleanedData;
//     }

//     const modalData = useMemo(() => {
//         return {
//             title: 'Save your risk analysis scenario',
//             description: 'Please input the name of the risk analysis and provide any additional metadata or notes that may help in identifying this analysis in the future.',
//             buttonText: 'Save Scenario'
//         }
//     }, []);

//     return (
//         <>
//             <CongratsDialog
//                 isOpen={isOpenCongratsDialog}
//                 onClose={closeCongratsDialog}
//             />
//             <Dialog open={isOpenSaveScenarioChanges} onOpenChange={onClose}>
//                 <DialogContent
//                     shouldHideCloseIcon={false}
//                     className="sm:max-w-[512px] lg:max-w-[712px] bg-white p-6 gap-0"
//                 >
//                     <DialogHeader>
//                         <DialogTitle className="font-nunito text-[#0F172A] text-lg font-semibold">
//                             {modalData.title}
//                         </DialogTitle>
//                         <DialogDescription className="font-nunito font-normal">
//                             <span className="text-sm text-slate-500 my-2 leading-5">{modalData.description}</span>
//                             <Form {...flowForm}>
//                                 <form onSubmit={flowForm.handleSubmit(flowSaveHandler)}>
//                                     <FormField
//                                         control={flowForm.control}
//                                         name="flowName"
//                                         render={() => (
//                                             <FormItem className="flex items-center space-x-4">
//                                                 <FormLabel className="font-bold text-sm text-slate-900 font-nunito">Scenario</FormLabel>
//                                                 <Input
//                                                     className={`mt-2 bg-white text-slate-900 placeholder:${isScenarioEditable ? `text-slate-900` : `text-slate-400`} focus-visible:ring-0 focus:outline-primary focus:focus-visible:border-color-primary shadow-none focus-visible:ring-offset-0 px-3 py-2 border border-slate-200 rounded-[6px]`}
//                                                     type="text"
//                                                     placeholder={scenarioName}
//                                                     value={scenario}
//                                                     onChange={(e) => setScenario(e.target.value)}
//                                                     // onBlur={field.onBlur}
//                                                     readOnly={!isScenarioEditable}
//                                                 />
//                                                 <FormMessage />

//                                                 <div className='relative group'>
//                                                     <Pencil className='cursor-pointer group-hover:text-green-500' onClick={() => setIsScenarioEditable(true)} />
//                                                     <span className="font-nunito absolute top-1/2 left-full transform -translate-y-1/2 ml-2 w-max px-2 py-1 bg-white text-black text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300 whitespace-nowrap font-semibold">
//                                                         <p className="inline text-red-700">(!)</p> Save as New Scenario
//                                                     </span>
//                                                 </div>

//                                             </FormItem>
//                                         )}
//                                     />
//                                     <FormField
//                                         control={flowForm.control}
//                                         name="features"
//                                         defaultValue={features && features[0] ? features[0] : ""}
//                                         render={({ field }) => (
//                                             <FormItem className="flex items-center space-x-4">
//                                                 <FormLabel className="font-bold text-sm text-slate-900 font-nunito">Features</FormLabel>
//                                                 <Select onValueChange={(value) => {
//                                                     field.onChange(value);
//                                                     setChoosenFeatureName(value);
//                                                 }} value={field.value} className="font-nunito">
//                                                     <FormControl>
//                                                         <SelectTrigger className="bg-white border-slate-300 placeholder:text-slate-400 shadow-none focus-visible:ring-0 focus:shadow-none focus:border-green-500 focus:ring-0 focus:ring-offset-0">
//                                                             <SelectValue placeholder="Select an option" />
//                                                         </SelectTrigger>
//                                                     </FormControl>
//                                                     <SelectContent className="font-nunito">
//                                                         {features?.map((col) => (
//                                                             <SelectItem className="font-nunito" value={col} key={col}>{col}</SelectItem>
//                                                         ))}
//                                                     </SelectContent>
//                                                 </Select>
//                                                 <FormMessage />
//                                             </FormItem>
//                                         )}
//                                     />
//                                     <div>
//                                         {(featuresTableData && featuresColDefs && featuresTableData[choosenFeatureName] && featuresColDefs[choosenFeatureName]) ? (
//                                             <div
//                                                 className="ag-theme-quartz mt-2" // applying the grid theme
//                                                 style={{ height: 335 }}
//                                             >
//                                                 <AgGridReact
//                                                     rowData={getCleanData(featuresTableData, choosenFeatureName)}
//                                                     ref={gridRef}
//                                                     columnDefs={featuresColDefs[choosenFeatureName]}
//                                                 />
//                                             </div>
//                                         ) :
//                                             <p className="text-center px-2 mt-2 mb-2">No Changes</p>
//                                         }
//                                         <div className="font-nunito right-0 flex justify-end text-green-600 font-bold">
//                                             <div className="p-2 border-[0.5px] border-slate-200 bg-green-100">
//                                                 <p>AVG Change </p>
//                                             </div>
//                                             <div className="p-2 border-[0.5px] border-slate-200 bg-green-50">
//                                                 <p>{isNaN(AvgChangeDict[choosenFeatureName] || NaN) ? '0.00%' : (AvgChangeDict[choosenFeatureName] * 100).toFixed(2) + '%'}</p>
//                                             </div>
//                                         </div>
//                                     </div>
//                                     <DialogFooter className="mt-4">
//                                         <Button
//                                             className="font-nunito font-bold flex items-center gap-2 py-2 px-4 border border-slate-200 text-slate-900 bg-white hover:text-slate-900 hover:bg-slate-100 text-[14px] rounded-[6px]"
//                                             type="button"
//                                             onClick={onClose}
//                                         >
//                                             Cancel
//                                         </Button>
//                                         <Button
//                                             className="font-nunito font-bold flex items-center gap-2 py-2 border-none px-4 border text-green-900 bg-green-200 hover:text-green-950 hover:bg-green-300 text-[14px] rounded-[6px]"
//                                             type="submit"
//                                             disabled={isSavingFlow}
//                                         >
//                                             {isSavingFlow ? 'Saving...' : modalData.buttonText}
//                                         </Button>
//                                     </DialogFooter>
//                                 </form>
//                             </Form>
//                         </DialogDescription>
//                     </DialogHeader>
//                 </DialogContent>
//             </Dialog>
//         </>
//     );
// };

// export default SaveScenarioChange;
